import { ProofConsole } from '../app/console';
import { defaultProofStep, type ProofPath } from '../lib/proof-navigation';
import { PUBLIC_PROOF } from '../lib/public-proof';
import { SiteFooter, SiteHeader } from './site-chrome';
import { Icon, Mark } from './visual';

const evidence = PUBLIC_PROOF.githubRepo + '/blob/main/docs/evidence/';
const purchaseLedger = 'https://stellar.expert/explorer/testnet/tx/01067cca03fa5de9c03bdc401b999fa4b241c3677721ce98a57f66848ad304a2';

function PurchaseReceipt() {
  return <article className="receipt-preview" aria-label="Recorded QuickSignal purchase receipt">
    <div className="receipt-paper">
      <div className="receipt-dateline"><span><Mark /> Purchase receipt</span><time dateTime="2026-11-14">14 Nov 2026</time></div>
      <h2>QuickSignal</h2>
      <p className="receipt-item">Dependency report</p>
      <p className="receipt-total">0.03 <span>XLM</span></p>
      <dl className="receipt-lines">
        <div><dt>Buyer</dt><dd>Gemini</dd></div>
        <div><dt>Per-payment limit</dt><dd>0.10 XLM</dd></div>
        <div><dt>Payment</dt><dd><Icon name="check" /> Verified in escrow</dd></div>
      </dl>
      <a className="receipt-ledger" href={purchaseLedger} target="_blank" rel="noreferrer">Testnet ledger 5,729,440<Icon name="external" /></a>
    </div>
  </article>;
}

export function PurchasePage({ initialPath = 'authorization', initialStep = defaultProofStep(initialPath) }: { initialPath?: ProofPath; initialStep?: number }) {
  return <>
    <SiteHeader page="home" />
    <main id="main" className="wrap" tabIndex={-1}>
      <section className="purchase-hero" aria-labelledby="hero-title">
        <div className="purchase-summary">
          <p className="eyebrow">Paid APIs on Stellar Testnet</p>
          <h1 id="hero-title">Give your agent <em>a spending limit.</em></h1>
          <p className="hero-description">Set a cap on what your assistant can spend. It can buy a paid API report within that limit, and the provider releases the report once the payment is verified.</p>
          <div className="purchase-actions">
            <a className="button primary" href="#use-case">View the purchase record<Icon name="arrow" /></a>
            <a className="video-link" href="/watch"><Icon name="play" />Watch the purchase <span>(1:53)</span></a>
          </div>
        </div>
        <PurchaseReceipt />
      </section>

      <section className="purchase-record" id="use-case" tabIndex={-1} aria-labelledby="use-case-title">
        <div className="record-heading">
          <p className="eyebrow"><time dateTime="2026-11-14">14 November 2026</time> · Application purchase</p>
          <h2 id="use-case-title">The QuickSignal purchase</h2>
          <p>Gemini needed a report on a fictional parser dependency. Its owner had funded 0.10 Testnet XLM and set the same limit per payment.</p>
          <dl className="purchase-offers" aria-label="Report offers at the time of the purchase">
            <div><dt>QuickSignal <small>Basic report · accepted quote</small></dt><dd>0.03 XLM</dd></div>
            <div><dt>DeepTrace <small>Extended report · catalog price</small></dt><dd>0.12 XLM</dd></div>
          </dl>
          <p className="price-note">Gemini purchased only QuickSignal. The merchant later raised its price to 0.04 XLM for future quotes.</p>
        </div>
        <div className="settlement">
          <h3 id="principles-title">From quote to payout</h3>
          <ol>
            <li><h4>Quote accepted</h4><p>Gemini chose QuickSignal. AegisPay reserved <strong>300,000 stroops</strong> against the task budget at the quoted price.</p></li>
            <li><h4>Payment verified, report released</h4><p>The API matched Velo’s successful execution to the Noir authorization on Stellar. Gemini read the report during its 15-minute access window. That window and the original policy have expired.</p><a href={evidence + 'first-app-purchase-2026-11-14/report.md'} target="_blank" rel="noreferrer">Purchase verification<Icon name="external" /></a></li>
            <li><h4>Merchant collected the payment</h4><p>Authorization first credited pending escrow. The merchant signed a separate claim for <strong>0.03 Testnet XLM</strong> at ledger 5,729,654, leaving zero pending.</p><a href={evidence + 'merchant-claim-2026-11-14/report.md'} target="_blank" rel="noreferrer">Merchant claim verification<Icon name="external" /></a></li>
          </ol>
        </div>
      </section>
      <ProofConsole initialPath={initialPath} initialStep={initialStep} />
    </main>
    <SiteFooter />
  </>;
}
