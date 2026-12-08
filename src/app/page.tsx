import Link from 'next/link';
import { Check, Mic, ShieldCheck, Sparkles } from 'lucide-react';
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
            <p className="eyebrow">AI Voice Examination Simulator</p>
            <h1 className="hero-title">
              Pass your oral exam before you ever step into the exam room.
            </h1>
            <p className="hero-lead">
              Rehearse with a strict, real-time AI examiner in German, English, or Spanish—timed to
              official phases and graded line-by-line against the real examination rubric.
            </p>

            <div className="hero-cta-row">
              <Link
                href="/simulate/goethe-b1-sprechen?mode=diagnostic"
                className="btn btn-primary btn-lg"
                id="hero-start-free-mock"
              >
                <Mic size={18} /> Try a Free 2-Min Mock
              </Link>
              <Link href="/#exams" className="btn btn-secondary btn-lg" id="hero-browse-exams">
                Browse 5 Launch Exams
              </Link>
            </div>

            <div className="hero-meta-row">
              <div className="hero-meta-item">
                <strong>No credit card</strong> for 2-min diagnostic
              </div>
              <div className="hero-meta-item">
                <strong>Official rubrics</strong> (Goethe, GMC, IHK, LOMLOE)
              </div>
              <div className="hero-meta-item">
                <strong>Voice + Transcript</strong> instant fixes
              </div>
            </div>
          </div>

          {/* Live Exam Specimen Preview */}
          <div className="card-elevated specimen-card" aria-label="Sample exam report preview">
            <div className="specimen-header">
              <div>
                <div className="specimen-title">Goethe-Zertifikat B1 · Teil 1</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Examiner: Frau Dr. Weber · Strict Timer
                </div>
              </div>
              <span className="font-mono tag tag-accent">02:14</span>
            </div>

            <div className="specimen-dialogue">
              <div className="dialogue-bubble dialogue-examiner">
                <span className="dialogue-label">AI Examiner (de-DE)</span>
                „Am Freitagabend habe ich leider schon einen Termin. Könnten wir die Abschiedsparty
                am Samstagnachmittag machen?“
              </div>
              <div className="dialogue-bubble dialogue-candidate">
                <span className="dialogue-label">Candidate Spoken Turn</span>
                „Ja, Samstag um 15 Uhr passt mir sehr gut! Ich kann die Getränke besorgen, weil ein
                Supermarkt direkt neben meiner Wohnung ist.“
              </div>
            </div>

            <div className="specimen-score-bar">
              <div>
                <strong style={{ color: 'var(--accent)', display: 'block' }}>
                  Predicted: 84 / 100 · Pass (Gut)
                </strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Strong Nebensatz („weil... ist“) · Add budget proposal next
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
              <div className="step-num">01 / CONFIGURE</div>
              <h3 className="step-title">Pick your exact exam & scenario</h3>
              <p className="step-desc">
                Choose from realistic exam prompts modeled on actual test-center formats—from
                Goethe B1 partner planning to PLAB 2 NHS patient consultations.
              </p>
            </div>

            <div className="card step-card">
              <div className="step-num">02 / SIMULATE</div>
              <h3 className="step-title">Speak live under strict timers</h3>
              <p className="step-desc">
                Talk directly with your AI examiner using your microphone (or type in quiet
                spaces). The examiner stays in character, challenges weak answers, and tracks phases.
              </p>
            </div>

            <div className="card step-card">
              <div className="step-num">03 / GRADE & DRILL</div>
              <h3 className="step-title">Get your official-rubric report</h3>
              <p className="step-desc">
                Receive an instant pass/fail forecast, domain-by-domain scores, exact phrase
                corrections, and an A+ model answer you can rehearse immediately.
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
              <h2 className="section-title">Pay once for your exam, or train across tracks.</h2>
              <p className="section-sub">
                A single human mock tutor costs €60–€150 per hour. Get unlimited rehearsal for a
                fraction of one exam retake fee.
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
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Test the voice simulator and rubric grading before spending a cent.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> 2 free diagnostic voice simulations
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Instant pass/fail score forecast
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Sample line-by-line correction
                </li>
              </ul>
              <Link
                href="/simulate/goethe-b1-sprechen?mode=diagnostic"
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
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Built for candidates with an upcoming exam date. No recurring subscription.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> 15 full timed mock exams (any scenario)
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Complete official-rubric breakdown
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> A+ model answers & weak-area drills
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Saved transcripts & progress tracking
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
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Unlimited rehearsals across all 5 exam tracks and every new exam we add.
                </p>
              </div>
              <ul className="feature-list">
                <li>
                  <Check size={16} color="var(--accent)" /> Unlimited full mock simulations
                </li>
                <li>
                  <Check size={16} color="var(--accent)" /> Access to Goethe, PLAB 2, FSP, IHK &amp; Oposiciones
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
