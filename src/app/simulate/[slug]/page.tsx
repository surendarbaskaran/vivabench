import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllExams, getExamBySlug } from '@/lib/exams';
import ExamRoom from '@/components/ExamRoom';

interface SimulatePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ scenario?: string; mode?: string }>;
}

export async function generateStaticParams() {
  return getAllExams().map((exam) => ({ slug: exam.slug }));
}

export async function generateMetadata({ params }: SimulatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExamBySlug(slug);
  if (!exam) return { title: 'Simulator | VivaBench' };

  return {
    title: `Live Simulator: ${exam.title} | VivaBench`,
    description: `Interactive voice examination room for ${exam.title}.`,
  };
}

async function SimulatorLoader({ params, searchParams }: SimulatePageProps) {
  const { slug } = await params;
  const { scenario, mode } = await searchParams;

  const exam = getExamBySlug(slug);
  if (!exam) {
    notFound();
  }

  const initialMode: 'diagnostic' | 'full' = mode === 'full' ? 'full' : 'diagnostic';

  return (
    <ExamRoom
      exam={exam}
      initialScenarioId={scenario}
      initialMode={initialMode}
    />
  );
}

export default function SimulatePage(props: SimulatePageProps) {
  return (
    <Suspense
      fallback={
        <div className="container sim-shell">
          <div className="card" style={{ padding: 32 }}>
            Loading examination room...
          </div>
        </div>
      }
    >
      <SimulatorLoader {...props} />
    </Suspense>
  );
}
