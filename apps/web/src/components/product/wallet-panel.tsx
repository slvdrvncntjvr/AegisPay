'use client';
import { useEffect, useRef, useState } from 'react';
import { connectedTestnetWallet, walletErrorText } from '../wallet';
import { amount, api, ApiError, errorText, jsonMutation, pendingWallet, positiveInteger, time, type ConsoleState, type Prepared, type WalletOperation, type WalletState } from './api';
import { Identifier, SectionTitle, Status } from './primitives';

const actionNames: Record<string, string> = { registerDevice: 'Register device', registerAgent: 'Set finite policy', fundEscrow: 'Fund escrow', revokeAgent: 'Revoke agent', sweepOnRevoke: 'Reclaim after revocation', claim: 'Claim merchant pending' };

export function WalletPanel({ state, fresh, refresh, onOwnerPolicyObserved }: {
  state: ConsoleState;
  fresh: boolean;
  refresh: () => Promise<void>;
  onOwnerPolicyObserved: (policy: WalletState['policy']) => void;
}) {
  const [observation, setObservation] = useState<WalletState | null>(null);
  const [observationError, setObservationError] = useState('');
  const [busy, setBusy] = useState(false);
  const [observingBalance, setObservingBalance] = useState(false);
  const [error, setError] = useState('');
  const [prepared, setPrepared] = useState<(Prepared & { kind: string; terms: Record<string, string> }) | null>(null);
  const [consent, setConsent] = useState(false);
  const [kind, setKind] = useState('registerDevice');
  const [integer, setInteger] = useState('');
  const [expiry, setExpiry] = useState('');
  const [localOperation, setLocalOperation] = useState<WalletOperation | null>(null);
  const [connectionStatus, setConnectionStatus] = useState('');
  const [clock, setClock] = useState(Date.now());
  const lock = useRef(false);
  const review = useRef<HTMLHeadingElement>(null);
  const role = state.role;
  const operations = localOperation ? [localOperation, ...state.walletOperations.filter(o => o.operationId !== localOperation.operationId)] : state.walletOperations;
  const pending = operations.some(pendingWallet);
  const actualKind = role === 'merchant' ? 'claim' : kind;
  const unresolvedPayment = (state.attempts ?? []).some(a => !['authorized', 'refused', 'expired', 'failed'].includes(a.status));
  const reclaimBlocked = actualKind === 'sweepOnRevoke' && unresolvedPayment;
  const needsAmount = ['registerAgent', 'fundEscrow'].includes(actualKind);
  const fundingCeiling = state.walletFundingCeilingStroops ?? '10000000';
  const fundingCeilingValid = positiveInteger(fundingCeiling, 10000000n);
  const integerValid = !needsAmount || positiveInteger(integer, actualKind === 'registerAgent' ? 1000000n : fundingCeilingValid ? BigInt(fundingCeiling) : 0n);
  const pendingOperation = operations.find(pendingWallet);
  const balance = role === 'owner' ? observation?.escrowStroops : observation?.pendingStroops;

  useEffect(() => {
    if (prepared) review.current?.focus();
  }, [prepared]);
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (prepared && Date.parse(prepared.expiresAt) <= clock) { setPrepared(null); setConsent(false); }
  }, [clock, prepared]);
  useEffect(() => {
    if (!localOperation) return;
    const saved = state.walletOperations.find(operation => operation.operationId === localOperation.operationId);
    if (saved && saved.status !== localOperation.status && (['confirmed', 'failed', 'expired'].includes(saved.status) || localOperation.status === 'prepared' && ['submitting', 'unknown'].includes(saved.status))) {
      setLocalOperation(saved); if (saved.status !== 'prepared') { setPrepared(null); setConsent(false); }
    }
  }, [state.walletOperations, localOperation]);
  async function checkConnection() {
    if (lock.current) return;
    if (!state.walletAddress) { setConnectionStatus('The configured wallet is unavailable. Refresh console state before connecting.'); return; }
    lock.current = true; setBusy(true); setConnectionStatus('Checking Freighter…');
    try {
      await connectedTestnetWallet(state.walletAddress);
      setConnectionStatus('Freighter is connected to the required account on Stellar Testnet.');
    } catch (error) { setConnectionStatus(walletErrorText(error)); }
    finally { lock.current = false; setBusy(false); }
  }

  async function observeBalance() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setObservingBalance(true); setObservationError('');
    try {
      const result = await api<WalletState>('/api/v1/wallet-state');
      if (typeof result.observedAt !== 'string' || result.observedLedger == null || role === 'owner' && typeof result.escrowStroops !== 'string' || role === 'merchant' && typeof result.pendingStroops !== 'string') throw new ApiError('INVALID_WALLET_RESPONSE');
      setObservation(result);
      if (role === 'owner') onOwnerPolicyObserved(result.policy ?? null);
      await refresh();
    } catch (e) { setObservationError(`Current chain observation unavailable. ${errorText(e)}`); }
    finally { lock.current = false; setBusy(false); setObservingBalance(false); }
  }
  async function prepare() {
    if (lock.current || pending || !fresh || !integerValid || reclaimBlocked) return;
    lock.current = true; setBusy(true); setError(''); setConsent(false);
    try {
      let input: Record<string, string> = { kind: actualKind };
      if (actualKind === 'registerAgent') {
        if (!Number.isFinite(Date.parse(expiry))) throw new ApiError('INVALID_EXPIRY');
        const end = new Date(expiry).getTime();
        if (end <= Date.now() || end > Date.now() + 3600000) throw new ApiError('EXPIRY_MUST_BE_WITHIN_ONE_HOUR');
        input = { ...input, maxAmountStroops: integer, expiresAt: new Date(end).toISOString() };
      } else if (actualKind === 'fundEscrow') input.amountStroops = integer;
      const result = await api<Prepared>('/api/v1/wallet-operations', jsonMutation('POST', input));
      if (typeof result.operationId !== 'string' || typeof result.unsignedXdr !== 'string' || result.signerAddress !== state.walletAddress || result.networkPassphrase !== 'Test SDF Network ; September 2015') throw new ApiError('INVALID_WALLET_PREPARATION');
      setPrepared({ ...result, kind: actualKind, terms: input });
      setLocalOperation({ operationId: result.operationId, kind: actualKind, status: 'prepared', expiresAt: result.expiresAt });
    } catch (e) { setError(`Wallet preparation unconfirmed. ${errorText(e)} Refresh console state before preparing another action.`); await refresh(); }
    finally { lock.current = false; setBusy(false); }
  }
  async function sign() {
    if (lock.current || !prepared || !consent || !fresh) return;
    lock.current = true; setBusy(true); setError('');
    let submitStarted = false;
    try {
      if (Date.parse(prepared.expiresAt) <= Date.now()) throw new ApiError('PREPARATION_EXPIRED');
      const { signPreparedWallet } = await import('../wallet');
      const signedXdr = await signPreparedWallet(prepared);
      // Clear review material before the single handoff. Any response loss leaves
      // only the original operation observation action, never a second submit.
      const id = prepared.operationId;
      setPrepared(null); setConsent(false); submitStarted = true;
      setLocalOperation({ operationId: id, kind: prepared.kind, status: 'unknown', expiresAt: prepared.expiresAt });
      const result = await api<WalletOperation>(`/api/v1/wallet-operations/${encodeURIComponent(id)}/submit`, jsonMutation('POST', { signedXdr }));
      if (result.operationId !== id || typeof result.status !== 'string') throw new ApiError('INVALID_WALLET_RESPONSE');
      setLocalOperation({ ...result, kind: prepared.kind, expiresAt: prepared.expiresAt });
      await refresh();
    } catch (e) { setError(submitStarted ? `Wallet handoff unresolved. Use Check wallet status for this saved operation. ${errorText(e)}` : walletErrorText(e)); }
    finally { lock.current = false; setBusy(false); }
  }
  async function observeOperation(op: WalletOperation) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const result = await api<WalletOperation>(`/api/v1/wallet-operations/${encodeURIComponent(op.operationId)}`);
      if (result.operationId !== op.operationId || typeof result.status !== 'string') throw new ApiError('WALLET_IDENTITY_MISMATCH');
      setLocalOperation({ ...result, kind: op.kind, expiresAt: op.expiresAt });
      if (result.status !== 'prepared') setPrepared(null);
      await refresh();
    } catch (e) { setError(errorText(e)); }
    finally { lock.current = false; setBusy(false); }
  }

  return (
    <section id={role === 'owner' ? 'policy' : 'claims'} className="pc-section" tabIndex={-1} aria-label={role === 'owner' ? 'Spending policy' : 'Pending funds'}>
      <SectionTitle
        title={role === 'owner' ? 'Spending policy and escrow' : 'Pending funds and claims'}
        detail={role === 'owner'
          ? 'Set a cap per payment and a policy expiry. Funded escrow and the task budget also limit each purchase.'
          : 'Verified payments credit pending escrow. Withdraw the pending balance with a separate merchant signature.'}
      />
      <div className="pc-wallet-grid">
        <div className="pc-policy-observation">
          <h3>{role === 'owner' ? 'Policy & escrow' : 'Merchant pending'}</h3>
          <div className="pc-balance">
            <span>{role === 'owner' ? 'Escrow balance' : 'Observed pending balance'}</span>
            <strong className={observation ? 'pc-amount' : undefined}>{observation ? amount(balance) : 'Unknown'}</strong>
            <p>{observation ? `${balance} integer stroops` : 'Refresh the chain observation to read this balance.'}</p>
          </div>
          {observation && <p className="pc-caption">Observed ledger <code>{String(observation.observedLedger)}</code> · <time>{time(observation.observedAt)}</time></p>}
          <button className="pc-button pc-chain-button" type="button" aria-label="Refresh chain observation" disabled={busy} onClick={() => { void observeBalance(); }}>
            {observingBalance ? 'Reading the chain…' : 'Refresh chain observation'}
          </button>
          {observationError && <p className="pc-error" role="alert">{observationError} {observation && 'The displayed values are the last successful observation.'}</p>}
          {role === 'owner' && (
            <>
              <dl className="pc-policy-facts">
                <div><dt>Configured agent</dt><dd><Status value={state.agent?.status ?? 'unprovisioned'} /></dd></div>
                <div><dt>Observed per-payment cap</dt><dd className={observation?.policy ? 'pc-amount' : undefined}>{observation ? observation.policy ? amount(observation.policy.maxAmountStroops) : 'No active policy observed' : 'Unknown'}</dd></div>
                <div><dt>Observed policy expiry</dt><dd>{observation?.policy ? time(observation.policy.expiresAt) : 'Unavailable'}</dd></div>
              </dl>
              {observation?.policy && Date.parse(observation.policy.expiresAt) <= clock && <p className="pc-notice">Observed policy has expired. Renew it to authorize new purchases.</p>}
            </>
          )}
          <details>
            <summary>{role === 'owner' && state.agent ? 'Configured policy snapshot & contracts' : 'Configured wallet'}</summary>
            <Identifier label={role === 'owner' ? 'Owner wallet' : 'Merchant wallet'} value={state.walletAddress} />
            {role === 'owner' && state.agent && <>
              <p className="pc-caption">Stored observations · cap <span className="pc-amount">{amount(state.agent.policyMaxStroops)}</span> · expiry {time(state.agent.policyExpiresAt)} · ledger {state.agent.policyObservedLedger ?? 'Unavailable'}</p>
              <div className="pc-id-grid">
                <Identifier label="Agent public key" value={state.agent.publicKey} />
                <Identifier label="Device hash" value={state.agent.deviceHash} />
                {(['deviceContractId', 'agentContractId', 'escrowContractId', 'assetContractId'] as const).map(k => <Identifier key={k} label={k} value={state.agent![k]} />)}
              </div>
            </>}
          </details>
        </div>

        <div className="pc-consent">
          <h3>{role === 'owner' ? 'Owner wallet actions' : 'Prepare a claim'}</h3>
          <p>Prepare the action, review its terms, then sign in Freighter with the configured Testnet wallet.</p>
          {role === 'owner' && state.agent?.status === 'unprovisioned' && <p className="pc-notice">Register the device, set a finite policy, then fund escrow. Check wallet status after each signature and wait for confirmation before continuing.</p>}
          <form onSubmit={e => { e.preventDefault(); void prepare(); }}>
            {role === 'owner' && (
              <label>
                Wallet action
                <select value={kind} disabled={busy || pending} onChange={e => { setKind(e.target.value); setInteger(''); }}>
                  {Object.entries(actionNames).filter(([key]) => key !== 'claim').map(([key,label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
            )}
            {needsAmount && <div className="pc-field">
              <label htmlFor="pc-wallet-amount">{actualKind === 'registerAgent' ? 'Per-payment cap in integer stroops (max 1000000)' : `Funding in integer stroops (${state.walletFundingCeilingStroops ? 'lifetime funding ceiling' : 'per-operation max'} ${fundingCeilingValid ? fundingCeiling : 'unavailable'})`}</label>
              <input id="pc-wallet-amount" aria-describedby="pc-wallet-amount-help" inputMode="numeric" pattern="[1-9][0-9]*" value={integer} disabled={busy || pending} onChange={e => setInteger(e.target.value)} required maxLength={39} />
              <small id="pc-wallet-amount-help"><span className="pc-amount">{amount(integer)}</span> · 1 XLM = 10000000 stroops{actualKind === 'fundEscrow' && state.walletFundingCeilingStroops && ` · Confirmed funding and unresolved reservations consume the lifetime ${amount(fundingCeiling)} authority; spending or reclaim never enables a top-up.`}</small>
            </div>}
            {actualKind === 'registerAgent' && <label>Policy expiry (your local time, within one hour)<input type="datetime-local" step="1" value={expiry} disabled={busy || pending} onChange={e => setExpiry(e.target.value)} required /></label>}
            {actualKind === 'sweepOnRevoke' && <p className="pc-notice">Reclaim requires independently confirmed revocation and no unresolved purchase. {reclaimBlocked ? 'An unresolved purchase blocks reclaim. Observe its saved identity; held funds remain reserved.' : 'The server rechecks both conditions before preparation and submission.'}</p>}
            {role === 'merchant' && <p className="pc-caption">The contract determines the claim amount from the pending balance when the transaction executes.</p>}
            <div className="pc-action-row">
              <button className="pc-button pc-primary" type="submit" disabled={busy || pending || !fresh || !integerValid || reclaimBlocked}>Prepare {actionNames[actualKind]?.toLowerCase()}</button>
              <button className="pc-button" type="button" disabled={busy || !fresh} onClick={() => { void checkConnection(); }}>Check Freighter connection</button>
            </div>
          </form>
          {connectionStatus && <p className="pc-notice" role="status">{connectionStatus}</p>}
          {pendingOperation && !prepared && <div className="pc-notice pc-wallet-recovery">
            <p>{pendingOperation.status === 'prepared'
              ? 'An unsigned preparation is saved. If its review was lost on reload, wait for expiry, then check its saved status.'
              : 'This operation may have been submitted. Check its saved status before taking another action.'}</p>
            <button className="pc-button" type="button" disabled={busy} onClick={() => { void observeOperation(pendingOperation); }}>Check current wallet status</button>
          </div>}
          {prepared && <div className="pc-wallet-review">
            <h4 ref={review} tabIndex={-1}>Review {actionNames[prepared.kind]?.toLowerCase()}</h4>
            <dl className="pc-policy-facts">
              <div><dt>Network</dt><dd>Stellar Testnet</dd></div>
              {prepared.terms.maxAmountStroops && <div><dt>Per-payment cap</dt><dd className="pc-amount">{amount(prepared.terms.maxAmountStroops)}</dd></div>}
              {prepared.terms.expiresAt && <div><dt>Requested policy expiry</dt><dd>{time(prepared.terms.expiresAt)}</dd></div>}
              {prepared.terms.amountStroops && <div><dt>Escrow funding</dt><dd className="pc-amount">{amount(prepared.terms.amountStroops)}</dd></div>}
              {prepared.kind === 'claim' && <div><dt>Claim amount</dt><dd>Pending balance at execution</dd></div>}
              <div><dt>Preparation expires</dt><dd>{time(prepared.expiresAt)}</dd></div>
            </dl>
            <Identifier label="Prepared operation ID" value={prepared.operationId} />
            <Identifier label="Required signer" value={prepared.signerAddress} />
            <label className="pc-check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />I reviewed this action and will verify the transaction in Freighter.</label>
            <button className="pc-button pc-primary" type="button" disabled={busy || !consent || !fresh || Date.parse(prepared.expiresAt) <= Date.now()} onClick={() => { void sign(); }}>Review &amp; sign in Freighter</button>
          </div>}
          {error && <p role="alert" className="pc-error">{error}</p>}
        </div>
      </div>

      {operations.length > 0 && <section className="pc-wallet-history" aria-label="Saved human wallet operations">
        <h3>Saved human wallet operations</h3>
        <p className="pc-caption">Check the status of an existing operation using its saved identity.</p>
        {operations.map(op => {
          const elapsed = op.status === 'prepared' && Date.parse(op.expiresAt) <= clock;
          return <div className="pc-wallet-op" key={op.operationId}>
            <div className="pc-row">
              <div className="pc-status-line"><strong>{actionNames[op.kind] ?? op.kind}</strong><Status value={elapsed ? 'expired' : op.status} /></div>
              <button className="pc-button" type="button" disabled={busy} onClick={() => { void observeOperation(op); }}>Check wallet status</button>
            </div>
            {elapsed && <p className="pc-notice">This unsigned preparation expired. Check its status to clear it, then prepare again.</p>}
            <details>
              <summary>Wallet operation identities</summary>
              <div className="pc-id-grid"><Identifier label="Wallet operation ID" value={op.operationId} /><Identifier label="Wallet transaction hash" value={op.txHash} /></div>
            </details>
          </div>;
        })}
      </section>}
    </section>
  );
}
