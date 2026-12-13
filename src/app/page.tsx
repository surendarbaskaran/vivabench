import Link from 'next/link';
import { FileUp, Mic, ShieldCheck } from 'lucide-react';
import { getAllExams } from '@/lib/exams';
import ExamCatalog from '@/components/ExamCatalog';
import PricingSection from '@/components/PricingSection';

export default function HomePage() {
  const exams = getAllExams();

  return (
    <>
      {/* Editorial Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-brand-pill">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-mark.png"
                alt=""
                style={{ width: 22, height: 22, objectFit: 'contain' }}
              />
              <span>AI Oral Defense &amp; Examination Simulator</span>
            </div>
            <h1 className="hero-title">
              Survive your viva, oral exam, or panel interview before test day.
            </h1>
            <p className="hero-lead">
              Upload your PhD thesis, research paper, or resume—or pick a global certification
              track. Face a realistic multi-examiner AI panel with live voice, strict timers, and
              instant official-rubric grading.
            </p>

            <div className="hero-cta-row">
              <Link
                href="/simulate/phd-thesis-viva?mode=diagnostic"
                className="btn btn-primary btn-lg"
                id="hero-start-free-mock"
              >
                <FileUp size={18} /> Try PhD / Thesis Viva Free
              </Link>
              <Link href="/#exams" className="btn btn-secondary btn-lg" id="hero-browse-exams">
                <Mic size={17} /> Browse All 8 Tracks
              </Link>
            </div>

            <div className="hero-meta-row">
              <div className="hero-meta-item">
                <strong>Upload up to 20 MB</strong> (PDF, Word .docx, TXT)
              </div>
              <div className="hero-meta-item">
                <strong>1-to-5 AI Panelists</strong> + live voice avatar
              </div>
              <div className="hero-meta-item">
                <strong>4 Free Mocks</strong> on every new account
              </div>
            </div>
          </div>

          {/* Live PhD Viva Panel Specimen Preview */}
          <div className="card-elevated specimen-card" aria-label="Sample thesis defense preview">
            <div className="specimen-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/avatars/examiner-chair.jpg"
                  alt="Prof. Dr. Elena Vance"
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2.5px solid var(--coral)',
                  }}
                />
                <div>
                  <div className="specimen-title">PhD Thesis Viva · Methodology Stage</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Prof. Dr. Elena Vance (Chair) · Grounded in uploaded PDF
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="hero-mini-wave" aria-hidden="true">
                  <span className="is-coral" />
                  <span className="is-coral" />
                  <span className="is-teal" />
                  <span className="is-coral" />
                  <span className="is-coral" />
                  <span className="is-coral" />
                  <span className="is-teal" />
                </div>
                <span className="font-mono tag tag-accent">04:12</span>
              </div>
            </div>

            <div className="specimen-dialogue">
              <div className="dialogue-bubble dialogue-examiner">
                <span className="dialogue-label">Methodology Critic</span>
                “Your dataset comes from two urban hospitals. What evidence shows your recall
                won’t collapse under demographic shift in rural clinics?”
              </div>
              <div className="dialogue-bubble dialogue-candidate">
                <span className="dialogue-label">Candidate Spoken Turn</span>
                “We ran a stratified hold-out validation by age and comorbidity index, keeping
                sensitivity above 94%, and we explicitly bound rural generalization in Chapter 6.”
              </div>
            </div>

            <div className="specimen-score-bar">
              <div>
                <strong style={{ color: 'var(--accent)', display: 'block' }}>
                  Predicted: 86 / 100 · Pass (Minor Revisions)
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Strong validity defense · Cite confidence interval next
                </span>
              </div>
              <ShieldCheck size={22} color="var(--accent)" />
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Multi-Exam Catalog */}
      <ExamCatalog exams={exams} />

      {/* How It Works */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">How VocaBench Works</p>
              <h2 className="section-title">Three steps from exam anxiety to predictable passes.</h2>
            </div>
          </div>

          <div className="steps-grid">
            <div className="card step-card">
              <div className="step-num">01 / GROUND</div>
              <h3 className="step-title">Upload your PDF or pick an official track</h3>
              <p className="step-desc">
                Drop in your thesis PDF, research paper, or resume + job description—or choose a
                prebuilt certification exam like Goethe B1, PLAB 2 OSCE, or IHK Fachgespräch.
              </p>
            </div>

            <div className="card step-card">
              <div className="step-num">02 / DEFEND</div>
              <h3 className="step-title">Face a live voice examiner panel</h3>
              <p className="step-desc">
                Speak directly with audio-synced examiner avatars under strict timers. Panelists
                rotate roles—Chair, Methodology Critic, External Reviewer—just like the real room.
              </p>
            </div>

            <div className="card step-card">
              <div className="step-num">03 / GRADE &amp; DRILL</div>
              <h3 className="step-title">Get your official-rubric report card</h3>
              <p className="step-desc">
                Receive an instant pass/fail forecast, domain-by-domain scores, exact phrase
                upgrades, and an A+ model answer you can rehearse immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Model Pricing Preview */}
      <section className="section" id="pricing-preview">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Transparent Pricing</p>
              <h2 className="section-title">Pay once for your defense, or train across tracks.</h2>
              <p className="section-sub">
                A single human mock tutor costs €60–€150 per hour. Because our voice runs right in
                your browser, you get unlimited rehearsal for a fraction of one retake fee.
              </p>
            </div>
            <Link href="/pricing" className="btn btn-secondary">
              Compare Plans
            </Link>
          </div>

          <PricingSection compact />
        </div>
      </section>
    </>
  );
}
