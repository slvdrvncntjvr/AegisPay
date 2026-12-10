import type { NextConfig } from 'next';
import { savedProofViews } from './src/lib/proof-navigation.ts';

const nextConfig: NextConfig = {
  transpilePackages: ['@aegispay/shared'],
  poweredByHeader: false,
  async rewrites() {
    // Saved links must show the requested step in the first HTML response.
    const saved = savedProofViews.map(({ path, boundary, slug }) => ({
      source: '/',
      has: [{ type: 'query' as const, key: 'proof', value: path }, { type: 'query' as const, key: 'boundary', value: boundary }],
      destination: `/proof/${slug}`,
    }));
    const defaultScenario = savedProofViews.filter(view => view.path === 'authorization').map(({ boundary, slug }) => ({
      source: '/',
      has: [{ type: 'query' as const, key: 'boundary', value: boundary }],
      missing: [{ type: 'query' as const, key: 'proof' }],
      destination: `/proof/${slug}`,
    }));
    const scenarios = ['refusal', 'recovery'].map(scenario => ({
      source: '/',
      has: [{ type: 'query' as const, key: 'proof', value: scenario }],
      destination: `/proof/${scenario}`,
    }));
    return { beforeFiles: [...saved, ...defaultScenario, ...scenarios], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
