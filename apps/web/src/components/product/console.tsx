'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon, Mark } from '../visual';
import { api, errorText, time, validateState, type ConsoleState, type WalletState } from './api';
import { AuditPanel } from './audit-panel';
import { MerchantPanel } from './merchant-panel';
import { RunPanel } from './run-panel';
import { WalletPanel } from './wallet-panel';

const workspaces = {
  owner: {
    title: 'Owner console',
    summary: 'Manage escrow and spending limits, assign tasks, and review the agent’s paid API calls.',
    sections: [
      { id: 'policy', label: 'Spending policy', icon: 'shield' },
      { id: 'run', label: 'Tasks', icon: 'intent' },
      { id: 'audit', label: 'Payment history', icon: 'receipt' },
    ],
  },
  merchant: {
    title: 'Merchant console',
    summary: 'Review pending funds, prepare a payout, and manage prices for future quotes.',
    sections: [
      { id: 'claims', label: 'Pending funds', icon: 'send' },
      { id: 'offers', label: 'Report offers', icon: 'intent' },
      { id: 'claim-audit', label: 'Claim history', icon: 'receipt' },
    ],
  },
} as const;

export function ProductConsole() {
  const [state, setState] = useState<ConsoleState | null>(null);
  const [fresh, setFresh] = useState(false);
  const [refreshing, setRefreshing] = useState(true);
  const [error, setError] = useState('');
  const [observedAt, setObservedAt] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [ownerPolicy, setOwnerPolicy] = useState<WalletState['policy']>();
  const lock = useRef(false);
  const mounted = useRef(false);
  const expired = useRef(false);
  const established = useRef(false);
  const navigation = useRef<HTMLElement>(null);
  const workspace = state && workspaces[state.role];
  const agent = state?.agent;
  const savedPolicy = agent?.policyObservedLedger && agent.status === 'active'
    ? { maxAmountStroops: agent.policyMaxStroops, expiresAt: agent.policyExpiresAt }
    : undefined;

  const refresh = useCallback(async () => {
    if (lock.current || expired.current) return;
    lock.current = true;
    setRefreshing(true);
    try {
      const result = validateState(await api<ConsoleState>('/api/v1/state'));
      if (mounted.current && !expired.current) {
        established.current = true;
        if (result.role === 'merchant') setOwnerPolicy(undefined);
        setState(result);
        setFresh(true);
        setError('');
        setObservedAt(new Date().toISOString());
      }
    } catch (e) {
      if (mounted.current && !expired.current) {
        setFresh(false);
        setError(errorText(e));
      }
    } finally {
      lock.current = false;
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const sessionExpired = () => {
      expired.current = true;
      setState(null);
      setFresh(false);
      window.location.replace(established.current ? '/login?expired=1' : '/login?required=1');
    };
    window.addEventListener('aegis-session-expired', sessionExpired);
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 20000);
    return () => {
      mounted.current = false;
      window.removeEventListener('aegis-session-expired', sessionExpired);
      window.clearInterval(timer);
    };
  }, [refresh]);

  useEffect(() => {
    if (!workspace) return;
    const sections = workspace.sections
      .map(({ id }) => document.getElementById(id))
      .filter(section => section !== null)
      .reverse();
    let anchorPosition: number | null = null;
    let frame = 0;

    function syncScroll() {
      frame = 0;
      // A short final section can reach the bottom before it reaches the top.
      if (anchorPosition === window.scrollY) return;
      anchorPosition = null;
      const nav = navigation.current;
      const threshold = nav && getComputedStyle(nav).position === 'sticky'
        ? nav.offsetHeight + 64
        : 110;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        setSectionId(sections[0]?.id ?? '');
        return;
      }
      const current = sections.find(section => section.getBoundingClientRect().top <= threshold);
      setSectionId(current?.id ?? sections.at(-1)?.id ?? '');
    }

    function scheduleScrollSync() {
      if (!frame) frame = window.requestAnimationFrame(syncScroll);
    }

    function syncLocation() {
      const target = sections.find(section => `#${section.id}` === window.location.hash);
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: 'instant' });
        anchorPosition = window.scrollY;
        setSectionId(target.id);
      } else {
        anchorPosition = null;
        scheduleScrollSync();
      }
    }

    // The linked section first mounts when the private state request succeeds.
    syncLocation();
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleScrollSync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', syncLocation);
      window.removeEventListener('scroll', scheduleScrollSync);
      window.removeEventListener('resize', scheduleScrollSync);
    };
  }, [workspace]);

  async function signOut() {
    if (leaving) return;
    setLeaving(true);
    setLeaveError('');
    try {
      await api('/api/session', { method: 'DELETE' });
      expired.current = true;
      setState(null);
      window.location.replace('/login');
    } catch (e) {
      setLeaveError(`Sign out could not be confirmed. ${errorText(e)} Try signing out again.`);
      setLeaving(false);
    }
  }

  return (
    <div className="product-console">
      <a href="#pc-main" className="pc-skip">Skip to console</a>
      <header className="pc-header">
        <a className="pc-brand" href="/" aria-label="AegisPay public proof"><Mark />AegisPay<span>.</span></a>
        <div className="pc-header-meta">
          <div className="pc-session">
            <span className="pc-network">Stellar Testnet</span>
            {state && <span className="pc-role">{state.role} access</span>}
          </div>
          {state && <button className="pc-button" type="button" disabled={leaving} onClick={() => { void signOut(); }}>{leaving ? 'Signing out…' : 'Sign out'}</button>}
        </div>
      </header>
      <main id="pc-main" className="pc-main" tabIndex={-1}>
        <div className="pc-masthead">
          <h1>{workspace?.title ?? 'Private console'}</h1>
          {workspace && <p>{workspace.summary}</p>}
        </div>
        {leaveError && <p className="pc-error pc-banner" role="alert">{leaveError}</p>}
        {state && workspace ? (
          <div className="pc-workspace">
            <div className="pc-navigation">
              <nav ref={navigation} aria-label="Console sections">
                {workspace.sections.map(({ id, label, icon }) => (
                  <a key={id} href={`#${id}`} aria-current={(sectionId || workspace.sections[0].id) === id ? 'location' : undefined}>
                    <Icon name={icon} /><span>{label}</span>
                  </a>
                ))}
              </nav>
              <div className="pc-sync">
                <div className="pc-freshness" role="status">
                  <span className={fresh ? 'pc-live-dot' : 'pc-stale-dot'} aria-hidden="true" />
                  <span>{fresh ? 'Saved account data' : 'Stale snapshot'}</span>
                </div>
                <p className="pc-sync-time">Received <time dateTime={observedAt}>{time(observedAt.slice(0, 19) + 'Z')}</time></p>
                <button className="pc-button" type="button" aria-label="Refresh console state" aria-disabled={refreshing} onClick={() => { void refresh(); }}>
                  <span aria-hidden="true">↻</span>{refreshing ? 'Refreshing…' : 'Refresh console state'}
                </button>
              </div>
            </div>
            <div className="pc-content" key={state.role}>
              {error && <p className="pc-error pc-banner" role="alert">Update unavailable. {error} Showing the last snapshot. Refresh before making changes.</p>}
              <WalletPanel state={state} fresh={fresh} refresh={refresh} onOwnerPolicyObserved={setOwnerPolicy} />
              {state.role === 'owner' ? (
                <>
                  <RunPanel runs={state.runs ?? []} offers={state.offers} fresh={fresh} ready={agent?.status === 'active'} policy={ownerPolicy === undefined ? savedPolicy : ownerPolicy} refresh={refresh} />
                  <AuditPanel attempts={state.attempts ?? []} />
                </>
              ) : <MerchantPanel offers={state.offers} claims={state.claims ?? []} fresh={fresh} refresh={refresh} />}
            </div>
          </div>
        ) : (
          <section className="pc-loading" aria-busy={refreshing}>
            <h2>{refreshing ? 'Checking private session…' : 'Console unavailable'}</h2>
            <p role="status">{error}</p>
            {!refreshing && <button className="pc-button" type="button" onClick={() => { void refresh(); }}>Reload console</button>}
          </section>
        )}
      </main>
      <footer className="pc-footer">
        <span>Fictional dependency reports</span>
        <a href="/#use-case">Public purchase record <Icon name="external" /></a>
      </footer>
    </div>
  );
}
