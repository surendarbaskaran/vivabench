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
                className="brand-light-only"
                style={{ width: 22, height: 22, objectFit: 'contain' }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-mark-dark.png"
                alt=""
                className="brand-dark-only"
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

      {/* Frequently Asked Questions (SEO + GEO Structured) */}
      <section className="section section-alt" id="faq">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">Frequently Asked Questions</p>
              <h2 className="section-title">Everything you need to know before your first mock.</h2>
            </div>
          </div>

          <div className="faq-grid">
            {HOMEPAGE_FAQS.map((item) => (
              <article key={item.q} className="card faq-card">
                <h3 className="faq-question">{item.q}</h3>
                <p className="faq-answer">{item.a}</p>
              </article>
            ))}
          </div>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: HOMEPAGE_FAQS.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a,
                },
              })),
            }),
          }}
        />
      </section>
    </>
  );
}

const HOMEPAGE_FAQS = [
  {
    q: 'How does VocaBench simulate a real PhD viva or oral exam?',
    a: 'You upload your thesis, research paper, or resume (up to 20 MB in PDF, Word .docx, or text format) or pick one of 8 official exam tracks. VocaBench spawns a 1-to-5 AI examiner panel that speaks aloud, rotates roles such as Chair and Methodology Critic, enforces strict timers, and grades your transcript against official-style rubrics.',
  },
  {
    q: 'Can I test VocaBench for free before purchasing a plan?',
    a: 'Yes. Every new VocaBench account includes 4 free mock sessions so you can test native voice transcription, document grounding, and rubric report cards before choosing a One-Time Exam Pass or Monthly Unlimited Subscription.',
  },
  {
    q: 'Which international oral exams and languages are supported?',
    a: 'VocaBench includes dedicated tracks for PhD & Master’s Thesis Vivas, Research & Grant Defenses, Custom Job Panel Interviews, Goethe-Zertifikat B1 & B2 Sprechen (German), PLAB 2 OSCE (UK Medical), German Medical FSP, IHK Fachgespräch, and Spain Oposiciones Oral—plus a Custom Persona Studio for any custom role or language.',
  },
  {
    q: 'Are uploaded theses, resumes, and voice recordings kept private?',
    a: 'Yes. Uploaded documents are parsed solely to ground your examination session and are not retained on disk after extraction. Raw audio clips are streamed securely over HTTPS for transcription and are never sold or shared with advertisers.',
  },
  {
    q: 'Does VocaBench work on mobile phones and older laptops?',
    a: 'Yes. VocaBench is an installable Progressive Web App (PWA) that runs directly in Chrome, Safari, and Edge on desktop, Android, and iOS—with lightweight server-side voice synthesis and instant browser fallback for older devices.',
  },
  {
    q: 'Can universities or hiring teams use VocaBench to evaluate candidates?',
    a: 'Yes. Using the Persona Studio, evaluators can configure a 1-to-5 examiner panel, generate a shareable assessment link, and review candidate transcripts, integrity telemetry, and structured rubric scores in the Evaluator Dashboard.',
  },
];

