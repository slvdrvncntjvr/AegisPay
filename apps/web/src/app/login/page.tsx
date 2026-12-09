'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon, Mark } from '../../components/visual';

export default function LoginPage() {
  const [role, setRole] = useState('owner');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('expired') === '1') {
      setError('Your session expired. Sign in again to continue.');
    }
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/session', {
        method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role, token }),
      });
      if (!response.ok) {
        let message = response.status === 429 ? 'Too many sign-in attempts. Please wait before trying again.' : 'Sign in unavailable. Check your access token and try again.';
        try {
          const data: unknown = await response.json();
          if (typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'object' && data.error !== null && 'message' in data.error && typeof data.error.message === 'string' && data.error.message.length <= 160) message = data.error.message;
        } catch { /* Proxy and non-JSON errors use the safe default. */ }
        setError(message);
        return;
      }
      window.location.replace('/app');
    } catch {
      setError('Sign in unavailable. Check your connection and try again.');
    } finally {
      setToken('');
      setBusy(false);
      lock.current = false;
    }
  }

  return <main className="login-shell">
    <a className="skip-link" href="#login-title">Skip to sign-in form</a>
    <header className="login-header">
      <a className="brand" href="/" aria-label="AegisPay home"><Mark />AegisPay<span className="brand-period">.</span></a>
      <a className="existing-session" href="/app">Open existing console<Icon name="arrow" /></a>
    </header>
    <div className="login-main">
      <section className="login-story">
        <h1>Operator sign-in</h1>
        <p>Owners control spending and review API purchases. Merchants price reports and sign claims for pending funds.</p>
        <div className="login-note">
          <p>Explore Gemini’s 0.03 Testnet XLM purchase of a fictional QuickSignal report without signing in.</p>
          <nav aria-label="Public purchase and video">
            <a href="/#use-case">View the purchase record<Icon name="arrow" /></a>
            <a href="/watch"><Icon name="play" />Watch Finals video (1:53)</a>
          </nav>
        </div>
      </section>
      <section className="login-form" aria-labelledby="login-title">
        <h2 id="login-title" tabIndex={-1}>Account access</h2>
        <p id="token-hint">Use the private access token for your selected role.</p>
        <form onSubmit={signIn}>
          <label>Role<select disabled={busy} value={role} onChange={e => { setRole(e.target.value); setToken(''); setError(''); }}><option value="owner">Owner</option><option value="merchant">Merchant</option></select></label>
          <label>Access token<input type="password" autoComplete="current-password" aria-describedby="token-hint" disabled={busy} maxLength={512} required value={token} onChange={e => setToken(e.target.value)} /></label>
          <button className="button primary" disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}<Icon name="arrow" /></button>
          <p className="login-error" role="alert">{error}</p>
        </form>
      </section>
    </div>
    <footer className="login-footer"><span>Testnet assets · Fictional reports</span><a href="/#proof">7 November contract integration<Icon name="arrow" /></a></footer>
  </main>;
}
