'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { PUBLIC_PROOF as proof } from '../lib/public-proof';
import { defaultProofStep, proofBoundaries, type ProofPath } from '../lib/proof-navigation';
import { Icon } from '../components/visual';
import './proof.css';

const paths = [ ['authorization', 'Authorization'], ['refusal', 'Over-cap refusal'], ['recovery', 'Recovery rule'] ] as const;
const steps = [
  { name: 'Intent', icon: 'intent', title: 'A configured 0.03 XLM request', description: 'The 7 November integration requested 0.03 Testnet XLM from the configured escrow. Gemini made its application purchase a week later.' },
  { name: 'Noir', icon: 'shield', title: 'Noir checked the spending policy', description: 'The agent signed the invocation. Noir enforced the owner’s 0.10 Testnet XLM per-payment cap against funded escrow.' },
  { name: 'Velo', icon: 'send', title: 'Velo sponsored the same invocation', description: 'Velo wrapped the signed Noir invocation in a fee-bump transaction and submitted it. The inner authorization and outer transaction have distinct hashes.' },
  { name: 'Evidence', icon: 'receipt', title: 'The ledger confirms the authorization', description: 'Velo reported success. The signed Noir invocation identifies the agent and asset. The verifier matched the invocation and escrow event to the same ledger transaction.' },
] as const;
const refusalSteps = [
  { title: 'An over-cap request', description: 'The historical contract simulation requested 0.12 Testnet XLM against a 0.10 XLM per-payment cap.' },
  { title: 'Noir refused 0.12 XLM', description: 'The request exceeded the historical 0.10 XLM cap. The live contract simulation returned AgentNotAuthorized before signing or submission.' },
  { title: 'Velo received no submission', description: 'The refusal ended the request during unsigned simulation. Velo had no signed invocation to sponsor or submit.' },
  { title: 'The simulation returned a refusal', description: 'The recorded result is AgentNotAuthorized. The ledger contains no failed transaction for this simulation.' },
] as const;
const recoverySteps = [
  { title: 'Keep the original purchase intent', description: 'A timeout leaves the outcome open. The application keeps the original quote and its budget reservation.' },
  { title: 'Keep the original signature', description: 'The saved operation retains its nonce and Noir authorization. A status check never asks the agent to sign again.' },
  { title: 'Look up the saved Velo reservation', description: 'The application checks the existing reservation and transaction identities. It does not submit a replacement payment.' },
  { title: 'Keep report access locked', description: 'An unresolved payment grants no report access. Access requires matching the completed Velo execution to the Noir authorization on the ledger.' },
] as const;
const money = (value: string) => (Number(value) / 10_000_000).toFixed(2);
const sourceEvidence = proof.githubRepo + '/blob/main/' + proof.evidencePath;

export function ProofConsole({ initialPath, initialStep }: { initialPath: ProofPath; initialStep: number }) {
  const [selectedPath, setPath] = useState<ProofPath | null>(null);
  const path = selectedPath ?? initialPath;
  const [step, setStep] = useState(initialStep);
  const [highlight, setHighlight] = useState(0);
  const tabs = useRef<(HTMLAnchorElement | null)[]>([]);
  const denied = path === 'refusal';
  const recovery = path === 'recovery';
  const descriptions = denied ? refusalSteps : recovery ? recoverySteps : steps;
  const stepStates = denied ? ['Requested', 'Refused', 'Not submitted', 'No transaction']
    : recovery ? ['Saved intent', 'No new signature', 'Observe identity', 'Access locked']
    : ['Requested', 'Authorized', 'Sponsored', 'Matched'];
  const inspectedStep = descriptions[step] ?? descriptions[3];
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(window.location.search);
      const savedPath = params.get('proof');
      const next = savedPath === 'refusal' || savedPath === 'recovery' || savedPath === 'authorization' ? savedPath : initialPath;
      const boundary = proofBoundaries.findIndex(id => id === params.get('boundary'));
      setPath(next);
      setStep(boundary >= 0 ? boundary : savedPath === null ? initialStep : defaultProofStep(next));
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [initialPath, initialStep]);
  useEffect(() => {
    if (path !== 'authorization') return;
    function openLinkedReceipt() {
      if (window.location.hash !== '#receipt') return;
      const receipt = document.getElementById('receipt');
      if (receipt instanceof HTMLDetailsElement) receipt.open = true;
    }
    openLinkedReceipt();
    window.addEventListener('hashchange', openLinkedReceipt);
    return () => window.removeEventListener('hashchange', openLinkedReceipt);
  }, [path]);
  function saveSelection(next: ProofPath, boundary: number, changePath = false) {
    const url = new URL(window.location.href);
    url.pathname = '/';
    url.searchParams.set('proof', next);
    url.searchParams.set('boundary', proofBoundaries[boundary] ?? 'evidence');
    url.hash = 'proof';
    if (changePath && next !== path) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
  }
  function select(next: ProofPath) {
    const boundary = defaultProofStep(next);
    setPath(next); setStep(boundary); setHighlight(n => n + 1);
    saveSelection(next, boundary, true);
  }
  function tabKeys(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % paths.length;
    else if (event.key === 'ArrowLeft') next = (index + paths.length - 1) % paths.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = paths.length - 1;
    else if (event.key === ' ') next = index;
    else return;
    event.preventDefault(); select((paths[next] ?? paths[0])[0]); tabs.current[next]?.focus();
  }
  return <section id="proof" className="proof" tabIndex={-1} aria-labelledby="proof-title">
    <div className="proof-heading">
      <div>
        <p className="record-label">{recovery ? 'Application recovery rule' : <>Recorded Testnet · <time dateTime="2026-11-07">7 Nov 2026</time></>}</p>
        <h2 id="proof-title">Noir and Velo contract integration</h2>
        <p className="proof-intro">{recovery ? 'If a payment is unresolved, the owner can inspect its saved identity while report access stays locked.'
          : denied ? 'An unsigned contract simulation checked a 0.12 XLM request against a 0.10 XLM limit.'
          : 'On 7 November, Noir authorized a payment and Velo sponsored the same transaction. Inspect each step and the ledger evidence.'}</p>
      </div>
      <div className="proof-context">
        <a className="presentation-link" href={`#tab-${path}`} onClick={event => {
          event.preventDefault();
          document.getElementById(`tab-${path}`)?.focus({ preventScroll: true });
          document.getElementById('proof')?.scrollIntoView();
        }}>Explore transaction steps<Icon name="arrow" /></a>
      </div>
    </div>
    <div className={`instrument ${denied ? 'is-refused' : ''} ${recovery ? 'is-recovery' : ''}`}>
      <div className="instrument-toolbar">
        <div className="path-tabs" role="tablist" aria-label="Evidence paths">{paths.map(([id, label], index) =>
          <a key={id} ref={el => { tabs.current[index] = el; }} id={`tab-${id}`} href={`/?proof=${id}#proof`}
            aria-controls="evidence-panel" role="tab" aria-selected={path === id} tabIndex={selectedPath === null || path === id ? 0 : -1}
            onKeyDown={event => tabKeys(event, index)} onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault(); select(id);
            }}>{label}</a>)}
        </div>
      </div>
      <div id="evidence-panel" role="tabpanel" aria-labelledby={`tab-${path}`} className="instrument-body" tabIndex={0}>
        <div className="trace-surface">
          <div className="trace-caption"><span>{recovery ? 'Illustrative recovery rule · not executed' : denied ? '7 November · unsigned contract simulation' : '7 November · configured payment'}</span><span className="trace-network">Stellar Testnet</span></div>
          <div className={`flow ${denied ? 'flow-refused' : ''}`} role="group" aria-label="Inspect the authorization boundaries">
            <span className="invocation-bracket">{denied ? 'Authority boundary' : recovery ? 'Saved operation identity' : 'Same signed invocation'}</span>
            <svg key={`${path}-${highlight}`} className={`flow-lines ${highlight ? 'was-selected' : ''}`} viewBox="0 0 600 120" preserveAspectRatio="none" fill="none" aria-hidden="true"><path className="flow-base" d="M65 60H535"/><path className="flow-active" d={denied ? 'M65 60H220' : recovery ? 'M65 60H375' : 'M65 60H535'} pathLength="1"/>{denied ? <path className="flow-stop" d="m210 47 20 26m0-26-20 26"/> : null}</svg>
            {steps.map((item, index) => <button key={item.name} disabled={selectedPath === null} type="button"
              className={`flow-step ${step === index ? 'is-inspected' : ''}`} aria-pressed={step === index} aria-controls="boundary-detail"
              onClick={() => { setStep(index); setHighlight(n => n + 1); saveSelection(path, index); }}>
              <span className="node"><Icon name={denied && index === 1 ? 'close' : recovery && index === 3 ? 'pause' : item.icon} /></span>
              <span>{item.name}</span><small>{stepStates[index]}</small>
            </button>)}
          </div>
          <div className="boundary-copy" id="boundary-detail" aria-live="polite" aria-atomic="true"><h3>{inspectedStep.title}</h3><p>{inspectedStep.description}</p></div>
          <noscript><details className="static-steps"><summary>Read all transaction steps</summary>
            {descriptions.map(item => <section key={item.title}><h4>{item.title}</h4><p>{item.description}</p></section>)}
          </details></noscript>
          <div className="trace-footnote"><span className={`trace-status ${denied ? 'denied' : ''}`}><Icon name={denied ? 'close' : recovery ? 'pause' : 'check'} />{denied ? 'Unsigned simulation · no submission' : recovery ? 'No entitlement while unknown' : 'Envelope + invocation + event matched'}</span></div>
        </div>
        <aside className="decision" aria-label="Evidence decision">
          <div className="decision-top"><span>{recovery ? 'Payment status after a timeout' : denied ? 'Simulated request' : '7 November authorization'}</span><span className={`decision-status ${denied ? 'refused' : recovery ? 'unknown' : ''}`}>{denied ? 'REFUSED' : recovery ? 'ILLUSTRATIVE' : 'VERIFIED'}<Icon name={denied ? 'close' : recovery ? 'pause' : 'check'} /></span></div>
          <div className={`amount ${recovery ? 'amount-unknown' : ''}`}>{recovery ? 'Unknown' : money(denied ? proof.refusal.amountStroops : proof.run.amountStroops)}{!recovery ? <span>XLM<span>Testnet</span></span> : null}</div>
          {!recovery && <><div className="cap-label"><span>Historical per-payment cap</span><strong>{money(proof.policy.maxStroops)} XLM</strong></div>
          <div className="cap-measure" aria-hidden="true"><span style={{ width: denied ? '100%' : '30%' }} /><i /><b /></div></>}
          <p className="decision-title">{recovery ? 'Observe the saved operation.' : denied ? 'No payment submitted.' : proof.run.authorizationState}</p>
          <p className="decision-description">{recovery ? 'The task budget stays reserved and the report stays locked.' : denied ? 'The contract refused the request before signing. No transaction reached the ledger.' : 'The funds entered merchant-pending escrow. A later claim paid the merchant.'}</p>
          {!recovery && <div className="policy-expiry"><Icon name="pause" /><span>Historical policy expired <time dateTime={proof.policy.expiresAt}>7 Nov, 15:32 UTC</time></span></div>}
        </aside>
      </div>
      <div className="instrument-bottom">
        <p>{recovery ? 'This view explains how the application handles an unresolved payment.' : <>The 7 November record covers the contract integration. See the <a href="#use-case">14 November model purchase</a> for API delivery.</>}</p>
        {path === 'authorization' && <a href={sourceEvidence} target="_blank" rel="noreferrer">Redacted evidence<Icon name="external" /></a>}
      </div>
    </div>
    {recovery && <div className="recovery-rule" id="receipt"><h3>Checking an unresolved payment</h3><p>The owner can inspect the original operation in payment history while the budget stays reserved.</p>
      <details><summary>Read recovery rule</summary><p id="recovery-detail">The application checks the saved reservation and transaction hashes without signing or submitting another payment. This public view performs no live status observation.</p></details>
    </div>}
    {denied && <div className="receipt-strip" id="receipt">
      <div><span>Simulation outcome</span><strong>{proof.refusal.errorName}</strong></div>
      <p>0 signatures. 0 submissions. The 0.12 XLM refusal is simulation evidence only.</p>
      <a href={sourceEvidence} target="_blank" rel="noreferrer">Inspect simulation evidence<Icon name="external" /></a>
    </div>}
    {path === 'authorization' && <>
      <div className="receipt-strip">
        <div><span>Authorization → separate claim</span><strong>{proof.run.claimState}</strong></div>
        <p>0.03 XLM entered merchant-pending escrow. A later, separate claim reduced that pending balance to zero.</p>
        <a href="#receipt-contents" onClick={() => { const receipt = document.getElementById('receipt'); if (receipt instanceof HTMLDetailsElement) receipt.open = true; }}>Inspect full receipt<Icon name="arrow" /></a>
      </div>
      <ReceiptDetails />
    </>}
  </section>;
}

function Identity({ label, value, href }: { label: string; value: string; href?: string }) {
  const [notice, setNotice] = useState('');
  return <div className="identity"><div className="identity-heading"><span>{label}</span><div>{href ? <a href={href} target="_blank" rel="noreferrer" aria-label={`Open ${label} in explorer`}>Explorer<Icon name="external" /></a> : null}<button type="button" onClick={async () => { try { await navigator.clipboard.writeText(value); setNotice(`${label} copied`); } catch { setNotice(`Copy unavailable. Select the full ${label} below.`); } }} aria-label={`Copy ${label}`}><Icon name={notice.endsWith('copied') ? 'check' : 'copy'} />Copy</button></div></div><code>{value}</code><span className="copy-notice" role="status">{notice}</span></div>;
}

function ReceiptDetails() {
  return <details className="receipt-details" id="receipt">
    <summary><span>7 November integration receipt<small>Transaction hashes, policy and escrow balances</small></span><span className="details-plus" aria-hidden="true" /></summary>
    <div className="receipt-content" id="receipt-contents" tabIndex={-1}>
      <div className="receipt-intro">
        <h3>How the hashes match</h3>
        <p>The inner hash identifies the signed Noir authorization. The outer hash identifies Velo’s fee-bump transaction and the observed event. The merchant claim has its own transaction hash.</p>
      </div>
      <div className="receipt-facts">
        <div><span>Observed on Testnet</span><strong><time dateTime={proof.observedAt}>7 Nov 2026, 15:23:19 UTC</time></strong></div>
        <div><span>Fee for this authorization</span><strong>{proof.fees.actualFeeStroops} stroops</strong><small>The outer ledger fee matched Velo’s report.</small></div>
        <div><span>Escrow originally funded</span><strong>{money(proof.policy.escrowStroops)} Testnet XLM</strong></div>
        <div><span>Authorization nonce</span><strong>{proof.run.nonce}</strong></div>
      </div>
      <Identity label="Inner Noir authorization" value={proof.txs.inner.hash} href={proof.txs.inner.url} />
      <Identity label="Outer fee-bump and event transaction" value={proof.txs.outer.hash} href={proof.txs.outer.url} />
      <Identity label="Separate merchant claim" value={proof.txs.claim.hash} href={proof.txs.claim.url} />
      <div className="balance-table">
        <h3>Escrow and merchant pending</h3>
        <table>
          <caption>Historical balances in Testnet XLM</caption>
          <thead><tr><th scope="col">Checkpoint</th><th scope="col">Escrow</th><th scope="col">Merchant pending</th></tr></thead>
          <tbody>
            <tr><th scope="row">After authorization</th><td>{money(proof.balances.afterAuthorization.escrow)}</td><td>{money(proof.balances.afterAuthorization.pending)}</td></tr>
            <tr><th scope="row">After claim</th><td>{money(proof.balances.afterClaim.escrow)}</td><td>{money(proof.balances.afterClaim.pending)}</td></tr>
          </tbody>
        </table>
      </div>
      <details className="technical-details">
        <summary>Policy and integration identities<span className="details-plus" aria-hidden="true" /></summary>
        <div>
          <Identity label="Operation ID" value={proof.operationId} />
          <Identity label="Agent public address" value={proof.run.agent} />
          <Identity label="Merchant public address" value={proof.run.merchant} />
          <Identity label="Testnet XLM asset" value={proof.policy.asset} />
          <Identity label="Device registry" value={proof.contracts.deviceRegistry} />
          <Identity label="Agent registry" value={proof.contracts.agentRegistry} />
          <Identity label="Payment escrow" value={proof.contracts.paymentEscrow} />
          <p className="sdk-versions">Recorded SDK versions · Noir {proof.sdkVersions.noir} · Stellar {proof.sdkVersions.stellar} · Velo {proof.sdkVersions.velo}. The policy expired at {proof.policy.expiresAt}.</p>
        </div>
      </details>
      <a className="text-link" href={sourceEvidence} target="_blank" rel="noreferrer">Open the redacted source evidence<Icon name="external" /></a>
    </div>
  </details>;
}
