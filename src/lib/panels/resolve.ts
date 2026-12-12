import { getExamBySlug } from '@/lib/exams';
import { ExamPack } from '@/lib/exams/types';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { CustomPanelRecord, customPanelToExamPack } from '@/lib/panels/converter';

export async function resolveExamPack(
  examSlug?: string,
  panelId?: string
): Promise<{ exam: ExamPack; isAssessmentSession: boolean; panelDocumentContext?: string } | null> {
  const effectivePanelId =
    panelId?.trim() ||
    (examSlug?.startsWith('custom-') ? examSlug.slice('custom-'.length) : undefined);

  if (effectivePanelId) {
    const admin = createAdminSupabaseClient();
    if (!admin) return null;

    const { data: row } = await admin
      .from('custom_panels')
      .select('*')
      .eq('id', effectivePanelId)
      .maybeSingle();

    if (!row) return null;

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

    return {
      exam: customPanelToExamPack(panel),
      isAssessmentSession: panel.panelMode === 'evaluation',
      panelDocumentContext: panel.documentContext,
    };
  }

  if (!examSlug) return null;
  const builtin = getExamBySlug(examSlug);
  if (!builtin) return null;

  return {
    exam: builtin,
    isAssessmentSession: false,
  };
}
