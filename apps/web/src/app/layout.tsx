import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  icons: { icon: '/icon.svg' },
  title: 'AegisPay — A paid API purchase on Stellar Testnet',
  description:
    'Gemini paid 0.03 Testnet XLM for a fictional dependency report. Inspect the verified API purchase, the merchant’s separate payout and the earlier Noir and Velo contract integration.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="preload" href="/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head>
      <body>{children}</body>
    </html>
  );
}
