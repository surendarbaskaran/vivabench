'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('billing');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div
        className="card"
        style={{
          padding: 24,
          background: 'var(--accent-soft)',
          borderColor: 'var(--accent-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <CheckCircle2 size={20} color="var(--accent)" />
          <strong style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>
            Message received — we&rsquo;ll reply within 24 hours
          </strong>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Thank you{name ? `, ${name}` : ''}. For urgent billing or Razorpay payment ID lookups,
          you can also email{' '}
          <a
            href={`mailto:support@vocabench.com?subject=${encodeURIComponent(
              `[VocaBench ${topic}] Support Request`
            )}&body=${encodeURIComponent(message)}`}
            style={{ color: 'var(--accent)', fontWeight: 700 }}
          >
            support@vocabench.com
          </a>{' '}
          directly.
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSubmitted(false);
            setMessage('');
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label
            htmlFor="contact-name"
            style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dr. A. Sharma"
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              fontSize: '0.92rem',
            }}
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              fontSize: '0.92rem',
            }}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-topic"
          style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}
        >
          Topic
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-strong)',
            fontSize: '0.92rem',
          }}
        >
          <option value="billing">Billing, Razorpay Payment, or Refund</option>
          <option value="support">Technical Support / Audio &amp; Upload Help</option>
          <option value="institutional">University / Enterprise / B2B Evaluation</option>
          <option value="privacy">Privacy &amp; Data Deletion Request</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}
        >
          Message (include Order / Payment ID if billing-related)
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you?"
          required
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-strong)',
            fontSize: '0.92rem',
            resize: 'vertical',
          }}
        />
      </div>

      <div>
        <button type="submit" className="btn btn-primary" id="contact-submit-btn">
          <Send size={15} /> Send Message
        </button>
      </div>
    </form>
  );
}
