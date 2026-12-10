import { ProofConsole, type ProofPath } from '../app/console';
import { PUBLIC_PROOF as proof } from '../lib/public-proof';
import { Icon, Mark } from './visual';

const signIn = 'https://aegispay-finals-app.onrender.com/login';
const evidence = proof.githubRepo + '/blob/main/docs/evidence/';

export function PurchasePage({ initialPath = 'authorization' }: { initialPath?: ProofPath }) {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header wrap">
      <a className="brand" href="/" aria-label="AegisPay home"><Mark />AegisPay<span className="brand-period">.</span></a>
      <nav aria-label="Main navigation">
        <a className="nav-story" href="#use-case">Purchase record</a>
        <a className="nav-proof" href="#proof">Contract integration</a>
        <a className="nav-login" href={signIn}>Operator sign-in<Icon name="external" /></a>
      </nav>
    </header>
    <main id="main" className="wrap" tabIndex={-1}>
      <section className="purchase-hero" aria-labelledby="hero-title">
        <div>
          <p className="purchase-date"><time dateTime="2026-11-14">14 November 2026</time> · Stellar Testnet</p>
          <h1 id="hero-title">Gemini bought a <span>dependency report.</span></h1>
        </div>
        <div className="purchase-summary">
          <p>Gemini paid QuickSignal <strong>0.03 Testnet XLM</strong> for a fictional parser report. The API matched Velo’s successful execution to the Noir authorization before releasing it. The merchant signed a separate claim.</p>
          <div className="purchase-actions">
            <a className="button primary" href="#use-case">View the purchase record<Icon name="arrow" /></a>
            <a className="video-link" href="/watch"><Icon name="play" />Watch Finals video <span>(1:53)</span></a>
          </div>
        </div>
      </section>
      <ProofConsole initialPath={initialPath} />
      <section className="purchase-record" id="use-case" tabIndex={-1} aria-labelledby="use-case-title">
        <div className="purchase-intro">
          <p className="purchase-date"><time dateTime="2026-11-14">14 November 2026</time> · Application purchase</p>
          <h2 id="use-case-title">The QuickSignal purchase</h2>
          <p>The paid API offered two reports for a fictional parser dependency. Gemini accepted a fixed quote for QuickSignal. The application reserved the price against its task budget, and Noir checked the owner’s per-payment cap and funded escrow.</p>
          <dl className="quoted-offers">
            <div><dt>QuickSignal <small>Basic report · purchased</small></dt><dd>0.03 XLM</dd></div>
            <div><dt>DeepTrace <small>Extended report · unpurchased</small></dt><dd>0.12 XLM</dd></div>
          </dl>
          <p className="price-note">Both prices are in Testnet XLM. The merchant later set QuickSignal’s price for future quotes to 0.04 XLM.</p>
        </div>
        <div className="purchase-outcome">
          <h3 id="principles-title">Receipt and payout</h3>
          <dl>
            <div>
              <dt>Verified API access</dt>
              <dd>One authorization credited <strong>300,000 stroops</strong> to merchant-pending escrow at ledger 5,729,440. Gemini read QuickSignal during its 15-minute access window. That window and the original spending policy have expired.</dd>
              <dd><a href={evidence + 'first-app-purchase-2026-11-14/report.md'} target="_blank" rel="noreferrer">Purchase verification<Icon name="external" /></a></dd>
            </div>
            <div>
              <dt>Separately signed merchant claim</dt>
              <dd>The merchant signed a second transaction to withdraw <strong>0.03 Testnet XLM</strong>. It settled at ledger 5,729,654, leaving zero pending and 0.07 XLM in owner escrow. The payout was verified on 15 November in Manila.</dd>
              <dd><a href={evidence + 'merchant-claim-2026-11-14/report.md'} target="_blank" rel="noreferrer">Merchant claim verification<Icon name="external" /></a></dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
    <footer className="site-footer wrap">
      <div><a className="brand" href="https://aegispay-live.vercel.app/"><Mark />AegisPay<span className="brand-period">.</span></a><p>Paid API reports on Stellar Testnet.</p></div>
      <nav aria-label="Project links">
        <a href={proof.githubRepo} target="_blank" rel="noreferrer">Source code<Icon name="external" /></a>
        <a href={proof.pitchPdf} target="_blank" rel="noreferrer">Pitch deck (PDF)<Icon name="external" /></a>
        <a href="https://drive.google.com/drive/folders/1hqwzOaG_qU9axjcLIjBUb1YeMWdOFq72?usp=sharing" target="_blank" rel="noreferrer">November video folder<Icon name="external" /></a>
        <a href="/api/health">Service health<Icon name="arrow" /></a>
      </nav>
    </footer>
  </>;
}
