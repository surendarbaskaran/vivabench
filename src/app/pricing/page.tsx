import PricingSection from '@/components/PricingSection';

export default function PricingPage() {
  return (
    <section className="section" style={{ paddingTop: 44 }}>
      <div className="container">
        <div style={{ maxWidth: 680, marginBottom: 32 }}>
          <p className="eyebrow">IP-Localized, Exam-Aligned Pricing</p>
          <h1
            className="hero-title"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)', marginBottom: 14 }}
          >
            Cheaper than a single tutoring hour—and ready at 2 AM.
          </h1>
          <p className="hero-lead" style={{ marginBottom: 0 }}>
            Start with <strong>2 free mock exams</strong> on any free account. Upgrade to a
            one-time Full Purchase for a fixed exam date, or Monthly Unlimited across all tracks.
          </p>
        </div>

        <PricingSection />
      </div>
    </section>
  );
}
