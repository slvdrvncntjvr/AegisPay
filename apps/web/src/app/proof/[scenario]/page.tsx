import { notFound } from 'next/navigation';
import { PurchasePage } from '../../../components/purchase-page';
import { proofPaths, savedProofViews } from '../../../lib/proof-navigation';

export const dynamicParams = false;

export function generateStaticParams() {
  return [...proofPaths, ...savedProofViews.map(view => view.slug)].map(scenario => ({ scenario }));
}

export default async function EvidencePage({ params }: { params: Promise<{ scenario: string }> }) {
  const { scenario } = await params;
  const saved = savedProofViews.find(view => view.slug === scenario);
  if (saved) return <PurchasePage initialPath={saved.path} initialStep={saved.step} />;
  const path = proofPaths.find(id => id === scenario);
  if (!path) notFound();
  return <PurchasePage initialPath={path} />;
}
