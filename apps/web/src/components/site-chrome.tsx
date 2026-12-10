import { PUBLIC_PROOF } from '../lib/public-proof';
import { Icon, Mark } from './visual';

function Brand() {
  return <a className="brand" href="/" aria-label="AegisPay home"><Mark />AegisPay<span>.</span></a>;
}

export function SiteHeader({ page }: { page?: 'home' | 'watch' | 'login' }) {
  const home = page === 'home' ? '' : '/';
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header wrap">
      <Brand />
      <nav aria-label="Main navigation">
        <a href={home + '#use-case'}>Purchase record</a>
        <a href={home + '#proof'}>Contract integration</a>
      </nav>
      {page === 'login'
        ? <a className="header-action" href="/app">Open existing console<Icon name="arrow" /></a>
        : <a className="header-action" href="/login">Sign in<Icon name="arrow" /></a>}
    </header>
  </>;
}

export function SiteFooter() {
  return <footer className="site-footer wrap">
    <div><Brand /><p>Paid API reports on Stellar Testnet.</p></div>
    <nav aria-label="Resources">
      <a href="/watch">Purchase walkthrough<Icon name="play" /></a>
      <a href={PUBLIC_PROOF.githubRepo + '/blob/main/docs/index.md'}>Technical documentation<Icon name="external" /></a>
    </nav>
  </footer>;
}
