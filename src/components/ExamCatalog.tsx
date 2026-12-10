'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, FileUp, Globe2, Mic } from 'lucide-react';
import { CATEGORY_LABELS, ExamCategory, ExamPack } from '@/lib/exams';

interface ExamCatalogProps {
  exams: ExamPack[];
}

const CATEGORIES: Array<ExamCategory | 'all'> = [
  'all',
  'academic-research',
  'interviews',
  'language',
  'healthcare',
  'career-civil',
];

export default function ExamCatalog({ exams }: ExamCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<ExamCategory | 'all'>('all');

  const filtered =
    activeCategory === 'all'
      ? exams
      : exams.filter((exam) => exam.category === activeCategory);

  return (
    <section className="section" id="exams">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="eyebrow">Universal Oral Defense &amp; Exam Engine</p>
            <h2 className="section-title">
              PhD vivas, custom interviews, and global high-stakes oral exams.
            </h2>
            <p className="section-sub">
              Upload your own thesis PDF, research paper, or resume—or choose an official
              certification track with strict timing, AI panel avatars, and instant rubric grading.
            </p>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter exams by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`filter-tab-${cat}`}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`filter-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="exam-grid">
          {filtered.map((exam) => (
            <article key={exam.slug} className="card exam-card" id={`exam-card-${exam.slug}`}>
              <div>
                <div className="exam-card-top">
                  <span className="tag tag-accent">{exam.examLanguage}</span>
                  {exam.supportsDocumentUpload ? (
                    <span className="tag">
                      <FileUp size={12} /> PDF / Doc Grounded
                    </span>
                  ) : (
                    <span className="tag">{exam.region}</span>
                  )}
                </div>

                <h3 className="exam-card-title">{exam.title}</h3>
                <p className="exam-card-sub">{exam.subtitle}</p>
              </div>

              <div>
                <div className="exam-card-stats">
                  <div>
                    <span className="stat-label">Panel &amp; Format</span>
                    <span
                      className="stat-value"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      <Clock size={13} /> {exam.totalDurationMinutes}m · {exam.panelists.length}{' '}
                      {exam.panelists.length > 1 ? 'panelists' : 'examiner'}
                    </span>
                  </div>
                  <div>
                    <span className="stat-label">Rubric Scale</span>
                    <span
                      className="stat-value"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      <Globe2 size={13} /> 0–{exam.maxTotalPoints} pts
                    </span>
                  </div>
                </div>

                <div className="exam-card-actions" style={{ marginTop: 14 }}>
                  <Link
                    href={`/simulate/${exam.slug}?mode=diagnostic`}
                    className="btn btn-primary btn-sm"
                    id={`start-demo-${exam.slug}`}
                  >
                    <Mic size={14} /> Free 2-Min Mock
                  </Link>
                  <Link
                    href={`/exams/${exam.slug}`}
                    className="btn btn-secondary btn-sm"
                    id={`view-exam-${exam.slug}`}
                  >
                    Syllabus <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
