'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Mark } from '../visual';
import { api, errorText, validateState, type ConsoleState } from './api';
import { RunPanel } from './run-panel';
import { WalletPanel } from './wallet-panel';
import { AuditPanel } from './audit-panel';
import { MerchantPanel } from './merchant-panel';

export function ProductConsole() {
  const [state, setState] = useState<ConsoleState | null>(null);
  const [fresh, setFresh] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [observedAt, setObservedAt] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [sectionHash, setSectionHash] = useState('');
  const role = state?.role;
  const lock = useRef(false);
  const mounted = useRef(false);
  const expired = useRef(false);
  const refresh = useCallback(async () => {
    if (lock.current || expired.current) return;
    lock.current = true;
    try {
      const result = validateState(await api<ConsoleState>('/api/v1/state'));
      if (mounted.current && !expired.current) { setState(result); setFresh(true); setError(''); setObservedAt(new Date().toISOString().replace('T', ' ').slice(0,19) + ' UTC'); }
    } catch (e) { if (mounted.current) { setFresh(false); setError(errorText(e)); } }
    finally { lock.current = false; if (mounted.current) setLoading(false); }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const sessionExpired = () => { expired.current = true; setState(null); setFresh(false); window.location.replace('/login?expired=1'); };
    window.addEventListener('aegis-session-expired', sessionExpired);
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 20000);
    return () => { mounted.current = false; window.removeEventListener('aegis-session-expired', sessionExpired); window.clearInterval(timer); };
  }, [refresh]);

  useEffect(() => {
    if (!role) return;
    const syncLocation = () => setSectionHash(window.location.hash);
    syncLocation();
    // On a direct link the section arrives after the private state request.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.classList.contains('pc-section')) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant' });
    }
    window.addEventListener('hashchange', syncLocation);
    return () => window.removeEventListener('hashchange', syncLocation);
  }, [role]);

  return <div className="product-console"><a href="#pc-main" className="pc-skip">Skip to console</a>
    <header className="pc-header"><a className="pc-brand" href="/" aria-label="AegisPay public proof"><Mark />AegisPay<span>.</span></a><div className="pc-header-meta"><span className="pc-network">Stellar Testnet</span><span className="pc-role"><span>Private console{role && ' / '}</span>{role}</span></div>{state && <button className="pc-button" disabled={leaving} onClick={async () => { if (leaving) return; setLeaving(true); try { await api('/api/session', { method: 'DELETE' }); expired.current = true; setState(null); window.location.replace('/login'); } catch(e) { setError(errorText(e)); setLeaving(false); } }}>Sign out</button>}</header>
    <main id="pc-main" className="pc-main" tabIndex={-1}>
      <div className="pc-masthead">
        <div>
          <h1>{role === 'merchant' ? 'Merchant console' : role === 'owner' ? 'Owner console' : 'Operator console'}</h1>
          {role && <p>{role === 'owner' ? 'Manage the agent’s spending policy, assign a task and review its paid API calls.' : 'Set report prices, check pending funds and sign a claim to collect them.'}</p>}
        </div>
        {role && <a className="pc-button" href={role === 'owner' ? '#audit' : '#claim-audit'}>{role === 'owner' ? 'View payment history' : 'View claim history'} <span aria-hidden="true">↓</span></a>}
      </div>
      {!state ? <section className="pc-loading" aria-busy={loading}><h2>{loading ? 'Checking private session…' : 'Console unavailable'}</h2><p role="status">{error}</p>{!loading && <button className="pc-button" onClick={() => { void refresh(); }}>Reload console</button>}</section> : <>
        <div className="pc-navigation"><nav aria-label="Console sections">{(state.role === 'owner' ? [['policy','Policy'],['run','Run'],['audit','Audit']] : [['claims','Pending & claim'],['offers','Offers'],['claim-audit','Claim history']]).map(([id,label]) => <a key={id} href={`#${id}`} aria-current={sectionHash === `#${id}` ? 'location' : undefined}>{label}</a>)}</nav><button className="pc-button" onClick={() => { void refresh(); }}>Refresh console state</button></div>
        <div className="pc-freshness"><span className={fresh ? 'pc-live-dot' : 'pc-stale-dot'} aria-hidden /><span><span role="status">{fresh ? 'Saved account data' : 'Stale snapshot · update unavailable'}</span> · received {observedAt}</span></div>
        {error && <p className="pc-error pc-banner" role="alert">{error} Previously received data may be stale.</p>}
        <WalletPanel state={state} fresh={fresh} refresh={refresh} />
        {state.role === 'owner' ? <><RunPanel runs={state.runs ?? []} offers={state.offers} fresh={fresh} ready={state.agent?.status === 'active'} refresh={refresh} /><AuditPanel attempts={state.attempts ?? []} /></> : <MerchantPanel offers={state.offers} claims={state.claims ?? []} fresh={fresh} refresh={refresh} />}
      </>}
    </main><footer className="pc-footer"><span>Stellar Testnet · Fictional dependency reports</span><a href="/#use-case">Public purchase record</a></footer>
  </div>;
}
