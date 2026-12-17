import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import {
  CustomPanelRecord,
  customPanelToExamPack,
} from '@/lib/panels/converter';
import { evaluateExamTranscript } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import { checkRateLimit } from '@/lib/security/guard';

export const maxDuration = 60;

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const rateErr = checkRateLimit(req, 'panel-submit', 15, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const { id } = await context.params;
    const body = (await req.json()) as {
      candidateName?: string;
      candidateEmail?: string;
      consentAccepted?: boolean;
      durationSeconds?: number;
      tabSwitchCount?: number;
      transcript?: TranscriptTurn[];
      documentContext?: string;
    };

    const candidateName = String(body.candidateName || '').trim().slice(0, 120);
    const candidateEmail = String(body.candidateEmail || '').trim().slice(0, 180);

    if (!candidateName || !candidateEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail)) {
      return NextResponse.json(
        { error: 'Valid candidate name and email are required.' },
        { status: 400 }
      );
    }

    if (!body.consentAccepted) {
      return NextResponse.json(
        { error: 'Candidate consent is required before submitting an oral evaluation.' },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: 'Database not configured.' },
        { status: 503 }
      );
    }

    const { data: row } = await admin
      .from('custom_panels')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!row) {
      return NextResponse.json(
        { error: 'Assessment link not found.' },
        { status: 404 }
      );
    }

    const panel: CustomPanelRecord = {
      id: row.id,
      organizationName: row.organization_name || '',
      title: row.title,
      topicBrief: row.topic_brief,
      language: row.language,
      speechLocale: row.speech_locale,
      durationMinutes: row.duration_minutes,
      panelMode: row.panel_mode,
      voiceOnlyLock: Boolean(row.voice_only_lock),
      hideScoreFromCandidate: Boolean(row.hide_score_from_candidate),
      documentContext: row.document_context || undefined,
      panelists: row.panelists_json || [],
      rubric: row.rubric_json || [],
    };

    const examPack = customPanelToExamPack(panel);
    const scenario = examPack.scenarios[0];
    const safeTranscript = Array.isArray(body.transcript) ? body.transcript.slice(0, 80) : [];
    const safeDocContext =
      typeof body.documentContext === 'string' ? body.documentContext.slice(0, 12000) : '';
    const combinedDoc = [panel.documentContext, safeDocContext]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 16000);

    const evaluation = await evaluateExamTranscript(
      examPack,
      scenario,
      safeTranscript,
      combinedDoc || undefined
    );

    const { data: inserted, error } = await admin
      .from('assessment_submissions')
      .insert({
        panel_id: panel.id,
        candidate_name: candidateName,
        candidate_email: candidateEmail,
        consent_accepted: Boolean(body.consentAccepted),
        duration_seconds: Math.max(0, Math.min(7200, Math.round(body.durationSeconds || 0))),
        tab_switch_count: Math.max(0, Math.min(1000, Math.round(body.tabSwitchCount || 0))),
        overall_score: evaluation.overallScore,
        max_score: evaluation.maxScore,
        percentage: evaluation.percentage,
        verdict: evaluation.verdict,
        decision: 'pending',
        executive_summary: evaluation.summary,
        transcript_json: safeTranscript,
        evaluation_json: evaluation,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Failed saving assessment submission:', error.message);
      return NextResponse.json(
        { error: 'Failed to store evaluation submission.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      submissionId: inserted?.id,
      hideScoreFromCandidate: panel.hideScoreFromCandidate,
      evaluation: panel.hideScoreFromCandidate ? null : evaluation,
    });
  } catch (err) {
    console.error('Error in POST /api/panels/[id]/submit:', err);
    return NextResponse.json(
      { error: 'Failed to submit assessment.' },
      { status: 500 }
    );
  }
}
