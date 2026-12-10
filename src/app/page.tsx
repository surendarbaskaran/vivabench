import Link from 'next/link';
import { Check, FileUp, Mic, ShieldCheck, Sparkles } from 'lucide-react';
import { getAllExams } from '@/lib/exams';
import ExamCatalog from '@/components/ExamCatalog';

export default function HomePage() {
  const exams = getAllExams();

  return (
    <>
      {/* Editorial Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">AI Oral Defense &amp; Examination Simulator</p>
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
                <strong>Upload any PDF</strong> (Thesis, Paper, CV + JD)
              </div>
              <div className="hero-meta-item">
                <strong>3-Examiner AI Panel</strong> + live voice avatar
              </div>
              <div className="hero-meta-item">
                <strong>Official rubrics</strong> (Academic, Goethe, GMC, IHK)
              </div>
            </div>
          </div>

          {/* Live PhD Viva Panel Specimen Preview */}
          <div className="card-elevated specimen-card" aria-label="Sample thesis defense preview">
            <div className="specimen-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/avatars/examiner-clinical.jpg"
                  alt="Prof. Dr. Elena Vance"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid var(--accent)',
                  }}
                />
                <div>
                  <div className="specimen-title">PhD Thesis Viva · Methodology Stage</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Prof. Dr. Elena Vance (Chair) · Grounded in uploaded PDF
                  </div>
                </div>
              </div>
              <span className="font-mono tag tag-accent">04:12</span>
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
              <p className="eyebrow">How VivaBench Works</p>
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

          <div className="pricing-grid">
            <div className="card pricing-card">
              <div>
                <span className="tag">Starter</span>
                <div className="price-amount">
                  €0 <span className="price-period">/ free diagnostic</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Test the voice examiner panel and rubric grading before spending a cent.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> 2 free diagnostic voice simulations
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> PDF thesis / resume upload supported
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Instant pass/fail score forecast
                </li>
              </ul>
              <Link
                href="/simulate/phd-thesis-viva?mode=diagnostic"
                className="btn btn-secondary"
              >
                Start Free Diagnostic
              </Link>
            </div>

            <div className="card pricing-card featured">
              <div>
                <span className="tag tag-accent">
                  <Sparkles size={12} /> Most Popular · One-Time
                </span>
                <div className="price-amount">
                  €29 <span className="price-period">one-time pass</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Built for candidates with an upcoming viva or exam date. No recurring billing.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> 15 full timed mocks (any scenario or PDF)
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Complete official-rubric breakdown
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> A+ model answers &amp; weak-area drills
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Saved transcripts &amp; progress tracking
                </li>
              </ul>
              <Link href="/pricing?plan=exam-pass" className="btn btn-primary">
                Get Exam Pass
              </Link>
            </div>

            <div className="card pricing-card">
              <div>
                <span className="tag">Pro Monthly</span>
                <div className="price-amount">
                  €19 <span className="price-period">/ month</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Unlimited rehearsals across all 8 tracks and every new exam pack we add.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> Unlimited full mock simulations
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> PhD Viva, Research, Interviews, Goethe, PLAB 2, FSP, IHK &amp; Oposiciones
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Cancel anytime in one click
                </li>
              </ul>
              <Link href="/pricing?plan=pro-monthly" className="btn btn-secondary">
                Choose Pro Monthly
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
