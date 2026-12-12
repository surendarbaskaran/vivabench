import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, Mic, Play } from 'lucide-react';
import { getAllExams, getExamBySlug } from '@/lib/exams';
import GeoOneTimePrice from '@/components/GeoOneTimePrice';

interface ExamPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllExams().map((exam) => ({ slug: exam.slug }));
}

export async function generateMetadata({ params }: ExamPageProps): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExamBySlug(slug);
  if (!exam) return { title: 'Exam Not Found | VivaBench' };

  return {
    title: exam.seoTitle,
    description: exam.seoDescription,
    keywords: exam.keywords,
  };
}

export default async function ExamDetailPage({ params }: ExamPageProps) {
  const { slug } = await params;
  const exam = getExamBySlug(slug);

  if (!exam) {
    notFound();
  }

  return (
    <section className="section" style={{ paddingTop: 36 }}>
      <div className="container">
        <Link
          href="/#exams"
          className="nav-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 24 }}
        >
          <ArrowLeft size={15} /> Back to all exam tracks
        </Link>

        <div className="detail-layout">
          {/* Left Column: Syllabus, Phases, Rubric, Scenarios */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <span className="tag tag-accent">{exam.examLanguage}</span>
                <span className="tag">{exam.officialBody}</span>
                <span className="tag">{exam.region}</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 2.85rem)', marginBottom: 12 }}>
                {exam.title}
              </h1>
              <p className="hero-lead" style={{ marginBottom: 0 }}>
                {exam.subtitle}
              </p>
            </div>

            {/* Official Exam Phases */}
            <div>
              <h2 className="section-title" style={{ fontSize: '1.55rem', marginBottom: 14 }}>
                Official Exam Structure
              </h2>
              <div className="phase-list">
                {exam.phases.map((phase) => (
                  <div key={phase.id} className="card phase-item">
                    <div className="phase-badge">0{phase.order}</div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          flexWrap: 'wrap',
                        }}
                      >
                        <strong style={{ fontSize: '1rem' }}>{phase.nativeTitle}</strong>
                        <span className="font-mono tag">
                          <Clock size={12} /> {Math.round(phase.durationSeconds / 60)} min
                        </span>
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                        {phase.instructions}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Rubric Table */}
            <div>
              <h2 className="section-title" style={{ fontSize: '1.55rem', marginBottom: 14 }}>
                Official Grading Rubric (0–{exam.maxTotalPoints} pts)
              </h2>
              <div className="card" style={{ overflow: 'hidden' }}>
                <table className="rubric-table">
                  <thead>
                    <tr>
                      <th>Criterion</th>
                      <th>What the AI Grader Checks</th>
                      <th style={{ textAlign: 'right' }}>Max Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exam.rubric.map((criterion) => (
                      <tr key={criterion.id}>
                        <td>
                          <strong>{criterion.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {criterion.nativeName}
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{criterion.description}</td>
                        <td className="font-mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {criterion.maxPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Practice Scenarios */}
            <div>
              <h2 className="section-title" style={{ fontSize: '1.55rem', marginBottom: 14 }}>
                Included Practice Scenarios
              </h2>
              <div className="phase-list">
                {exam.scenarios.map((scenario) => (
                  <div key={scenario.id} className="card" style={{ padding: 20 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        marginBottom: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong>{scenario.title}</strong>
                      <span className="tag">{scenario.difficulty}</span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                      {scenario.candidateBrief}
                    </p>
                    <Link
                      href={`/simulate/${exam.slug}?scenario=${scenario.id}&mode=full`}
                      className="btn btn-secondary btn-sm"
                      id={`launch-scenario-${scenario.id}`}
                    >
                      <Play size={13} /> Launch This Scenario
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Launch Card */}
          <aside className="card-elevated" style={{ padding: 24, position: 'sticky', top: 92 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              Ready to practice?
            </p>
            <h2 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: 10 }}>
              Simulate {exam.shortTitle}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              Examiner persona: <strong>{exam.examinerRole}</strong>. Passing threshold:{' '}
              <strong>{exam.passingScorePercent}%</strong>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <Link
                href={`/simulate/${exam.slug}?mode=diagnostic`}
                className="btn btn-primary btn-lg"
                id="exam-detail-start-diagnostic"
              >
                <Mic size={16} /> Start Free 2-Min Diagnostic
              </Link>
              <Link
                href={`/simulate/${exam.slug}?mode=full`}
                className="btn btn-secondary btn-lg"
                id="exam-detail-start-full"
              >
                Start Full Timed Mock ({exam.totalDurationMinutes} min)
              </Link>
            </div>

            <div
              style={{
                paddingTop: 16,
                borderTop: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="var(--accent)" /> Speech-to-text &amp; AI voice in{' '}
                {exam.examLanguage}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="var(--accent)" /> Instant 0–{exam.maxTotalPoints}{' '}
                rubric score card
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} color="var(--accent)" /> Full Purchase from{' '}
                <GeoOneTimePrice /> one-time (2 free mocks included)
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
