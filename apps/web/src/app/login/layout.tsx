import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'AegisPay — Private Testnet sign-in' };

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
