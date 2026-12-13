'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  FileUp,
  ExternalLink,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { CustomPanelPersonaInput } from '@/lib/panels/converter';
import { trackEvent } from '@/lib/analytics';

interface PanelPreset {
  label: string;
  title: string;
  topicBrief: string;
  panelMode: 'practice' | 'evaluation';
  panelists: CustomPanelPersonaInput[];
}

const PRESETS: PanelPreset[] = [
  {
    label: 'PhD / Thesis Committee (3)',
    title: 'Doctoral Thesis Defense Committee',
    topicBrief:
      'Defend the originality, methodology, statistical validity, and real-world limitations of your thesis or research paper.',
    panelMode: 'practice',
    panelists: [
      {
        id: 'p-1',
        name: 'Prof. Dr. Elena Vance',
        role: 'Committee Chair',
        strictness: 'balanced',
        voiceStyle: 'female',
        focus: 'Originality, structure, and clear framing of the research gap',
        behavior:
          'Opens formally, ensures the candidate states their core contribution clearly, and keeps the panel on track.',
      },
      {
        id: 'p-2',
        name: 'Prof. Marcus Thorne',
        role: 'Methodology Critic',
        strictness: 'adversarial',
        voiceStyle: 'male',
        focus: 'Experimental rigor, baselines, edge cases, and statistical threats',
        behavior:
          'Skeptical and incisive. Interrupts vague claims and demands concrete numbers, ablations, or proofs.',
      },
      {
        id: 'p-3',
        name: 'Dr. Claire Bennett',
        role: 'External Examiner',
        strictness: 'strict',
        voiceStyle: 'warm-female',
        focus: 'External generalizability, ethics, and future publication impact',
        behavior:
          'Polite yet probing. Tests whether the candidate truly understands limitations beyond their dataset.',
      },
    ],
  },
  {
    label: 'Hiring / Technical Evaluation (2)',
    title: 'Senior Backend Engineer Oral Screening',
    topicBrief:
      'Evaluate candidate system design depth, debugging under pressure, latency optimization trade-offs, and ownership.',
    panelMode: 'evaluation',
    panelists: [
      {
        id: 'p-1',
        name: 'Aarav Mehta',
        role: 'Staff Systems Architect',
        strictness: 'strict',
        voiceStyle: 'male',
        focus: 'Distributed systems, database bottlenecks, caching, and fault tolerance',
        behavior:
          'Asks sharp architectural follow-ups. Challenges hand-wavy answers with real traffic failure scenarios.',
      },
      {
        id: 'p-2',
        name: 'Nadia Lindqvist',
        role: 'Engineering Manager',
        strictness: 'balanced',
        voiceStyle: 'warm-female',
        focus: 'Ownership, cross-team communication, and pragmatic prioritization',
        behavior:
          'Probes real past project decisions, trade-offs made under deadlines, and conflict resolution.',
      },
    ],
  },
  {
    label: '1-on-1 Visa / Oral Officer (1)',
    title: 'Embassy / Student Visa Oral Interview',
    topicBrief:
      'Verify study plans, financial preparedness, academic fit, and post-graduation career clarity in crisp spoken answers.',
    panelMode: 'practice',
    panelists: [
      {
        id: 'p-1',
        name: 'Consular Officer Miller',
        role: 'Visa Adjudicator',
        strictness: 'strict',
        voiceStyle: 'female',
        focus: 'Concise factual answers, funding clarity, and strong home-country ties',
        behavior:
          'Direct, time-pressured, and formal. Asks rapid follow-up questions if an answer sounds rehearsed or vague.',
      },
    ],
  },
];

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-strong)',
  background: 'var(--bg-surface)',
  fontSize: '0.92rem',
};

export default function PersonaStudioPage() {
  const [title, setTitle] = useState(PRESETS[0].title);
  const [organizationName, setOrganizationName] = useState('');
  const [topicBrief, setTopicBrief] = useState(PRESETS[0].topicBrief);
  const [language, setLanguage] = useState('English');
  const [speechLocale, setSpeechLocale] = useState<'en-US' | 'en-GB' | 'de-DE' | 'es-ES'>('en-US');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [panelMode, setPanelMode] = useState<'practice' | 'evaluation'>('evaluation');
  const [voiceOnlyLock, setVoiceOnlyLock] = useState(false);
  const [hideScoreFromCandidate, setHideScoreFromCandidate] = useState(true);
  const [documentContext, setDocumentContext] = useState('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [panelists, setPanelists] = useState<CustomPanelPersonaInput[]>(PRESETS[0].panelists);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSharePath, setCreatedSharePath] = useState<string | null>(null);
  const [savedToDb, setSavedToDb] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    void fetch('/api/user/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { authenticated?: boolean } | null) =>
        setIsAuthenticated(Boolean(d?.authenticated))
      )
      .catch(() => setIsAuthenticated(false));
  }, []);

  const applyPreset = (preset: PanelPreset) => {
    setTitle(preset.title);
    setTopicBrief(preset.topicBrief);
    setPanelMode(preset.panelMode);
    setPanelists(preset.panelists.map((p) => ({ ...p })));
    setCreatedSharePath(null);
    setError(null);
  };

  const addPanelist = () => {
    if (panelists.length >= 5) return;
    const idx = panelists.length + 1;
    setPanelists((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: `Panelist ${idx}`,
        role: 'Domain Examiner',
        strictness: 'balanced',
        voiceStyle: idx % 2 === 0 ? 'male' : 'female',
        focus: 'Technical accuracy and clarity',
        behavior: 'Asks structured follow-up questions based on candidate answers.',
      },
    ]);
  };

  const removePanelist = (id: string) => {
    if (panelists.length <= 1) return;
    setPanelists((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePanelist = (id: string, patch: Partial<CustomPanelPersonaInput>) => {
    setPanelists((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus('Reading document (up to 20 MB)...');
    try {
      const { uploadAndExtractDocument } = await import('@/lib/uploadDocument');
      const data = await uploadAndExtractDocument(file, (msg) => setUploadStatus(msg));
      if (!data.text) {
        setUploadStatus(data.error || 'Could not read document.');
      } else {
        setDocumentContext(data.text);
        setUploadStatus(
          `Loaded ${data.fileName} (${Math.round((data.charCount || 0) / 100) / 10}k chars).`
        );
        trackEvent('doc_uploaded', {
          examSlug: 'persona-studio',
          metadata: { charCount: data.charCount, fileSize: file.size },
        });
      }
    } catch {
      setUploadStatus('Upload failed. You can paste your brief directly below.');
    } finally {
      inputEl.value = '';
      setIsUploading(false);
    }
  };

  const handleCreatePanel = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const res = await fetch('/api/panels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          organizationName,
          topicBrief,
          language,
          speechLocale,
          durationMinutes,
          panelMode,
          voiceOnlyLock,
          hideScoreFromCandidate,
          documentContext,
          panelists,
        }),
      });
      const data = (await res.json()) as {
        id?: string;
        sharePath?: string;
        savedToDb?: boolean;
        error?: string;
      };

      if (!res.ok || !data.sharePath) {
        setError(data.error || 'Could not create custom panel.');
        return;
      }

      setCreatedSharePath(data.sharePath);
      setSavedToDb(Boolean(data.savedToDb));
      trackEvent('panel_created', {
        examSlug: `custom-${data.id}`,
        metadata: {
          panelistCount: panelists.length,
          panelMode,
          voiceOnlyLock,
        },
      });
    } catch {
      setError('Network error creating panel. Please retry.');
    } finally {
      setIsSaving(false);
    }
  };

  const fullShareUrl =
    createdSharePath && typeof window !== 'undefined'
      ? `${window.location.origin}${createdSharePath}`
      : createdSharePath || '';

  const copyShareUrl = async () => {
    if (!fullShareUrl) return;
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px 72px', maxWidth: 980 }}>
      <div style={{ marginBottom: 26 }}>
        <p className="eyebrow">1-to-N Plain Persona Engine</p>
        <h1 className="section-title" style={{ marginBottom: 10 }}>
          Custom Examiner Panel &amp; Evaluation Studio
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 720, lineHeight: 1.6 }}>
          Define 1 to 5 custom examiner personas with exact roles, strictness, and behaviors. Use it
          for personal practice or generate a shareable <strong>Evaluation Link</strong> where
          candidates are interviewed aloud and their transcripts &amp; AI summaries appear in your{' '}
          <Link href="/evaluator" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Evaluator Dashboard
          </Link>
          .
        </p>
      </div>

      {panelMode === 'evaluation' && isAuthenticated === false && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            marginBottom: 20,
            background: 'var(--warn-soft)',
            borderColor: '#f3d7a4',
            color: 'var(--warn)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: '0.86rem',
          }}
        >
          <span>
            <strong>Evaluator Tip:</strong> Sign in before creating an Evaluation Link so candidate
            transcripts &amp; rubric scores automatically appear in your Evaluator Dashboard.
          </span>
          <Link href="/login?next=/studio" className="btn btn-secondary btn-sm">
            Sign In
          </Link>
        </div>
      )}

      {/* Quick Presets */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset(preset)}
          >
            <Sparkles size={14} /> {preset.label}
          </button>
        ))}
      </div>

      {createdSharePath && (
        <div
          className="card-elevated"
          style={{
            padding: 24,
            marginBottom: 28,
            borderColor: 'var(--accent)',
            background: 'var(--accent-soft)',
          }}
        >
          <strong style={{ display: 'block', fontSize: '1.05rem', marginBottom: 6 }}>
            Custom Panel Ready — Shareable Link Created
          </strong>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            {savedToDb
              ? 'Saved to Supabase. Share this link with candidates or open it now to test.'
              : 'Link generated. Note: Ensure the updated supabase/schema.sql tables are applied in Supabase so shared links persist across sessions.'}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              readOnly
              value={fullShareUrl}
              style={{ ...inputStyle, flex: '1 1 280px', fontFamily: 'var(--font-mono)' }}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copyShareUrl()}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <Link href={createdSharePath} className="btn btn-primary btn-sm">
              <ExternalLink size={15} /> Launch Room
            </Link>
            <Link href="/evaluator" className="btn btn-ghost btn-sm">
              Evaluator Dashboard
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={(e) => void handleCreatePanel(e)} style={{ display: 'grid', gap: 22 }}>
        {/* Panel Basics */}
        <section className="card" style={{ padding: 26, display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>1. Session &amp; Mode Settings</h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 14,
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Assessment / Exam Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Senior Rust Engineer Oral Screen"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Organization / Department (Optional)
              </label>
              <input
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g., Acme Engineering / Dept. of CS"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
              Topic Brief / Evaluation Goal *
            </label>
            <textarea
              required
              rows={3}
              value={topicBrief}
              onChange={(e) => setTopicBrief(e.target.value)}
              placeholder="Describe what the panel must examine, probe, or verify..."
              style={inputStyle}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 14,
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Spoken Language
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Speech Locale
              </label>
              <select
                value={speechLocale}
                onChange={(e) =>
                  setSpeechLocale(e.target.value as 'en-US' | 'en-GB' | 'de-DE' | 'es-ES')
                }
                style={inputStyle}
              >
                <option value="en-US">English (US / Global)</option>
                <option value="en-GB">English (UK)</option>
                <option value="de-DE">German (DE)</option>
                <option value="es-ES">Spanish (ES)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={3}
                max={45}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value) || 10)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Panel Mode
              </label>
              <select
                value={panelMode}
                onChange={(e) => setPanelMode(e.target.value as 'practice' | 'evaluation')}
                style={inputStyle}
              >
                <option value="evaluation">Evaluation Mode (Shareable Link + Candidate Report)</option>
                <option value="practice">Self-Practice Mode (Immediate Score)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', paddingTop: 6 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={voiceOnlyLock}
                onChange={(e) => setVoiceOnlyLock(e.target.checked)}
              />
              Voice-Only Lock (disable typing during evaluation)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={hideScoreFromCandidate}
                onChange={(e) => setHideScoreFromCandidate(e.target.checked)}
              />
              Hide numeric score from candidate (send privately to Evaluator Dashboard)
            </label>
          </div>
        </section>

        {/* Reference Document Upload */}
        <section className="card" style={{ padding: 26, display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                2. Reference Document (Optional — PDF, Word .docx, TXT, Image · up to 20 MB)
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Upload a job description, rubric, thesis abstract, or SOP so every examiner questions directly from it.
              </p>
            </div>
            <label
              htmlFor="studio-doc-upload"
              className="btn btn-secondary btn-sm"
              style={{ cursor: 'pointer' }}
            >
              <FileUp size={15} /> {isUploading ? 'Parsing...' : 'Upload PDF / Word / TXT'}
            </label>
            <input
              id="studio-doc-upload"
              type="file"
              accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
              onChange={(e) => void handleDocUpload(e)}
              style={{ display: 'none' }}
            />
          </div>
          {uploadStatus && (
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent)' }}>
              {uploadStatus}
            </div>
          )}
          <textarea
            rows={3}
            value={documentContext}
            onChange={(e) => setDocumentContext(e.target.value)}
            placeholder="Or paste reference syllabus, rubric, job description, or candidate brief here..."
            style={inputStyle}
          />
        </section>

        {/* 1 to N Panelists */}
        <section className="card" style={{ padding: 26, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} color="var(--accent)" />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                3. Examiner Personas ({panelists.length} of 5)
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addPanelist}
              disabled={panelists.length >= 5}
            >
              <Plus size={15} /> Add Persona
            </button>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {panelists.map((p, idx) => (
              <div
                key={p.id}
                style={{
                  padding: 18,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-subtle)',
                  display: 'grid',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.94rem' }}>Examiner #{idx + 1}</strong>
                  {panelists.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removePanelist(p.id)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 12,
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                      Name
                    </label>
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => updatePanelist(p.id, { name: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                      Role / Title
                    </label>
                    <input
                      type="text"
                      value={p.role}
                      onChange={(e) => updatePanelist(p.id, { role: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                      Strictness
                    </label>
                    <select
                      value={p.strictness}
                      onChange={(e) =>
                        updatePanelist(p.id, {
                          strictness: e.target.value as CustomPanelPersonaInput['strictness'],
                        })
                      }
                      style={inputStyle}
                    >
                      <option value="supportive">Supportive</option>
                      <option value="balanced">Balanced</option>
                      <option value="strict">Strict</option>
                      <option value="adversarial">Adversarial / Stress-Test</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                      Voice &amp; Portrait
                    </label>
                    <select
                      value={p.voiceStyle}
                      onChange={(e) =>
                        updatePanelist(p.id, {
                          voiceStyle: e.target.value as CustomPanelPersonaInput['voiceStyle'],
                        })
                      }
                      style={inputStyle}
                    >
                      <option value="female">Female Chair (Kore)</option>
                      <option value="male">Male Critic (Fenrir)</option>
                      <option value="warm-female">Warm Female Examiner (Aoede)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                    Focus Area
                  </label>
                  <input
                    type="text"
                    value={p.focus}
                    onChange={(e) => updatePanelist(p.id, { focus: e.target.value })}
                    placeholder="What specific competency or angle does this persona test?"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: 4 }}>
                    Behavior &amp; Questioning Style
                  </label>
                  <textarea
                    rows={2}
                    value={p.behavior}
                    onChange={(e) => updatePanelist(p.id, { behavior: e.target.value })}
                    placeholder="e.g., Probes for concrete metrics, pushes back on hand-wavy claims..."
                    style={inputStyle}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {error && (
          <div style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/evaluator" className="btn btn-secondary">
            View Evaluator Dashboard
          </Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={isSaving}>
            {isSaving ? 'Creating Panel & Share Link...' : 'Create Panel & Generate Link'}
          </button>
        </div>
      </form>
    </div>
  );
}
