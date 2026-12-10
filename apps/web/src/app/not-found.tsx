import { SiteHeader } from '../components/site-chrome';
import { Icon } from '../components/visual';

export default function NotFound() {
  return <>
    <SiteHeader />
    <main className="missing-page wrap" id="main" tabIndex={-1}>
      <p className="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p>The address may have changed. You can still open the recorded purchase or sign in to your workspace.</p>
      <a className="button primary" href="/#use-case">View the purchase record<Icon name="arrow" /></a>
    </main>
  </>;
}
