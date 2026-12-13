import { Suspense } from 'react';
import AssessmentRunner from '@/components/AssessmentRunner';
import BrandLoader from '@/components/BrandLoader';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function AssessmentLoader({ params }: PageProps) {
  const { id } = await params;
  return <AssessmentRunner panelId={id} />;
}

export default function AssessPage(props: PageProps) {
  return (
    <Suspense fallback={<BrandLoader fullScreen label="Loading oral evaluation room..." />}>
      <AssessmentLoader params={props.params} />
    </Suspense>
  );
}
