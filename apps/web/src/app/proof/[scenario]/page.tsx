import { notFound } from 'next/navigation';
import { PurchasePage } from '../../../components/purchase-page';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ scenario: 'refusal' }, { scenario: 'recovery' }];
}

export default async function EvidencePage({ params }: { params: Promise<{ scenario: string }> }) {
  const { scenario } = await params;
  if (scenario !== 'refusal' && scenario !== 'recovery') notFound();
  return <PurchasePage initialPath={scenario} />;
}
