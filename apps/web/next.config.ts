import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@aegispay/shared'],
  poweredByHeader: false,
  async rewrites() {
    // Deliver the selected record in the first HTML response on a cold load.
    const beforeFiles = ['refusal', 'recovery'].map(scenario => ({
      source: '/',
      has: [{ type: 'query' as const, key: 'proof', value: scenario }],
      destination: `/proof/${scenario}`,
    }));
    return { beforeFiles, afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
