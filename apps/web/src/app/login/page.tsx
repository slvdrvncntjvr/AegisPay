'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '../../components/visual';

export default function LoginPage() {
  const [role, setRole] = useState('owner');
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const lock = useRef(false);
  const tokenField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('expired') === '1') setMessage('Your session expired. Sign in again to continue.');
    else if (params.get('required') === '1') setMessage('Sign in to open your workspace.');
    setReady(true);
  }, []);
  useEffect(() => {
    if (invalid && !busy) tokenField.current?.focus();
  }, [invalid, busy]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setInvalid(false);
    setMessage('');
    try {
      const response = await fetch('/api/session', {
        method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role, token }),
      });
      if (response.ok) {
        window.location.replace('/app');
      } else if (response.status === 401 || response.status === 403) {
        setInvalid(true);
        setMessage('Access token not accepted');
      } else if (response.status === 429) {
        setMessage('Too many sign-in attempts. Wait before trying again.');
      } else {
        setMessage('Sign in unavailable. Try again in a moment.');
      }
    } catch {
      setMessage('Sign in unavailable. Check your connection and try again.');
    } finally {
      setToken('');
      setBusy(false);
      lock.current = false;
    }
  }

  return <main className="access-main wrap" id="main" tabIndex={-1}>
    <section className="access-form" aria-labelledby="login-title">
      <p className="eyebrow">Private workspace · Stellar Testnet</p>
      <h1 id="login-title">Sign in</h1>
      <p id="token-hint">Use the access token issued for your role.</p>
      <form onSubmit={signIn} aria-busy={busy || !ready}>
        <label>Role<select disabled={busy || !ready} value={role} aria-describedby="role-hint" onChange={e => {
          setRole(e.target.value); setToken(''); setMessage(''); setInvalid(false);
        }}><option value="owner">Owner</option><option value="merchant">Merchant</option></select></label>
        <p id="role-hint">{role === 'owner' ? 'Manage your agent’s spending policy and purchases.' : 'Update report prices and collect verified payments.'}</p>
        <label>Access token<input ref={tokenField} type="password" autoComplete="current-password" aria-describedby="token-hint login-message"
          aria-invalid={invalid || undefined} disabled={busy || !ready} maxLength={512} required value={token} onChange={e => {
            setToken(e.target.value); setInvalid(false); setMessage('');
          }} /></label>
        <button className="button primary" disabled={busy || !ready} type="submit">{busy ? 'Signing in…' : 'Sign in'}<Icon name="arrow" /></button>
        <p id="login-message" className="login-error" role="status">{message}</p>
        <noscript>Enable JavaScript to sign in to the private workspace.</noscript>
      </form>
    </section>
    <aside className="access-aside" aria-labelledby="public-record-title">
      <p className="eyebrow">Public purchase record</p>
      <h2 id="public-record-title">Explore a recorded purchase</h2>
      <p>See how Gemini spent 0.03 Testnet XLM on a fictional QuickSignal report and how the merchant collected the payment.</p>
      <nav aria-label="Public purchase resources">
        <a href="/#use-case">View the purchase record<Icon name="arrow" /></a>
        <a href="/watch"><Icon name="play" />Watch the purchase (1:53)</a>
      </nav>
    </aside>
  </main>;
}
