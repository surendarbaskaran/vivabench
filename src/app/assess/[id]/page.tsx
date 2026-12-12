import { Suspense } from 'react';
import AssessmentRunner from '@/components/AssessmentRunner';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function AssessmentLoader({ params }: PageProps) {
  const { id } = await params;
  return <AssessmentRunner panelId={id} />;
}

export default function AssessPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: '72px 24px', textAlign: 'center' }}>
          Loading oral evaluation room...
        </div>
      }
    >
      <AssessmentLoader params={props.params} />
    </Suspense>
  );
}
