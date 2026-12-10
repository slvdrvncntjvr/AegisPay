import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata: Metadata = { title: 'AegisPay — Private Testnet sign-in', robots: { index: false, follow: false } };

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <><SiteHeader page="login" />{children}<SiteFooter /></>;
}
