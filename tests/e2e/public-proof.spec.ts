import { test, expect } from '@playwright/test';
import { PUBLIC_PROOF as proof } from '../../apps/web/src/lib/public-proof.js';

const base = process.env.UI_BASE_URL ?? 'http://127.0.0.1:3017';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
test.use({ launchOptions: executablePath ? { executablePath } : {} });

test('recorded proof exposes real amounts and refuses before submission without financial calls', async ({ page }) => {
  const mutations: string[] = [];
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) mutations.push(request.url()); });
  await page.goto(base);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const offers = page.getByLabel('Report offers at the time of the purchase');
  await expect(offers.locator('div').filter({ hasText: 'QuickSignal' })).toContainText('accepted quote');
  await expect(offers.locator('div').filter({ hasText: 'DeepTrace' })).toContainText('catalog price');
  await page.getByRole('link', { name: 'Contract integration', exact: true }).click();
  await expect(page.locator('.amount')).toContainText('0.03');
  await expect(page.locator('.cap-label')).toContainText('0.10 XLM');
  await expect(page.locator('.policy-expiry')).toContainText('Historical policy expired');
  await expect(page.locator('.instrument-bottom')).toContainText('The 7 November record covers the contract integration');
  await expect(page.locator('.instrument-bottom a[href="#use-case"]')).toHaveText('14 November model purchase');
  await page.getByRole('button', { name: /^Noir / }).click();
  await expect(page.locator('.boundary-copy')).toContainText('The agent signed the invocation. Noir enforced');
  await page.getByRole('tab', { name: 'Over-cap refusal' }).click();
  await expect(page.locator('.amount')).toContainText('0.12');
  await expect(page.locator('.decision-title')).toHaveText('No payment submitted.');
  await expect(page.getByRole('link', { name: 'Inspect simulation evidence' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/' + proof.evidencePath);
  await expect(page.getByRole('link', { name: 'Inspect full receipt' })).toHaveCount(0);
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await page.getByRole('button', { name: /^Intent / }).click();
  await expect(page.locator('.boundary-copy')).toContainText('0.12 Testnet XLM');
  await page.getByRole('button', { name: /^Velo / }).click();
  await expect(page.locator('.boundary-copy')).toContainText('Velo had no signed invocation to sponsor or submit');
  await expect(page.getByRole('button', { name: /^Velo / })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('button', { name: /^Velo / })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.boundary-copy')).toContainText('Velo had no signed invocation to sponsor or submit');
  expect(mutations).toEqual([]);
});

test('tabs support keyboard navigation and recovery never offers another payment', async ({ page }) => {
  await page.goto(base);
  await page.getByRole('link', { name: 'Explore transaction steps' }).press('Enter');
  await expect(page.getByRole('tab', { name: 'Authorization', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'Recovery rule' })).toBeFocused();
  await expect(page.locator('.trace-caption')).toContainText('not executed');
  await expect(page.locator('.decision-description')).toContainText('report stays locked');
  await page.getByRole('button', { name: /^Velo / }).click();
  await expect(page.locator('.boundary-copy')).toContainText('Look up the saved Velo reservation');
  await page.getByText('Read recovery rule', { exact: true }).click();
  await expect(page.locator('#recovery-detail')).toContainText('no live status observation');
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /pay again|retry payment|buy now/i })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Recovery rule' })).toHaveAttribute('aria-selected', 'true');
  expect(new URL(page.url()).searchParams.get('proof')).toBe('recovery');
  await page.goto(base);
  await expect(page.getByRole('tab', { name: 'Authorization', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.record-label')).toContainText('Recorded Testnet');
});

test('public routes recover from a missing page and preserve evidence history', async ({ page }) => {
  const missing = await page.goto(base + '/missing-record');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'View the purchase record' }).click();
  await expect(page.locator('#use-case')).toBeFocused();
  await page.getByRole('link', { name: 'Contract integration', exact: true }).click();
  for (const [label, id] of [['Over-cap refusal','refusal'], ['Recovery rule','recovery']] as const) {
    await page.getByRole('tab', { name: label }).click();
    await expect(page).toHaveURL(new RegExp('proof=' + id));
  }
  await page.goBack();
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
});

test('receipt and recovery details work with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(base);
    await page.getByRole('link', { name: 'Inspect full receipt' }).click();
    await expect(page.locator('details#receipt')).toHaveAttribute('open', '');
    await page.getByRole('tab', { name: 'Recovery rule' }).click();
    await expect(page.locator('#proof')).toBeFocused();
    await page.locator('summary').filter({ hasText: 'Read recovery rule' }).press('Enter');
    await expect(page.locator('#recovery-detail')).toBeVisible();
    await page.getByText('Read all transaction steps', { exact: true }).click();
    await expect(page.locator('.static-steps')).toContainText('Keep the original purchase intent');
    await page.goto(base + '/?proof=refusal&boundary=velo#proof');
    await expect(page.locator('#boundary-detail h3')).toHaveText('Velo received no submission');
    await expect(page.locator('#boundary-detail p')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
  } finally { await context.close(); }
});

test('evidence links return the selected record before client scripts load', async ({ page }) => {
  const mutations: string[] = [];
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) mutations.push(request.url()); });
  const scripts = /\.js(?:\?|$)/;
  await page.route(scripts, route => route.abort());
  await page.goto(base);
  await page.getByRole('tab', { name: 'Authorization', exact: true }).focus();
  await page.keyboard.press('Tab');
  const refusal = page.getByRole('tab', { name: 'Over-cap refusal' });
  await expect(refusal).toBeFocused();
  await refusal.press('Enter');
  await expect(refusal).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('link', { name: 'Inspect simulation evidence' })).toBeVisible();
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Recovery rule' }).click();
  await expect(page.locator('#receipt')).toContainText('Checking an unresolved payment');
  await expect(page.getByRole('heading', { name: 'The QuickSignal purchase' })).toBeAttached();
  await page.getByRole('tab', { name: 'Authorization', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Inspect full receipt', exact: true })).toBeVisible();
  await page.unroute(scripts);
  await page.goto(base + '/?proof=refusal&boundary=velo#proof');
  await expect(refusal).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('button', { name: /^Velo / })).toHaveAttribute('aria-pressed', 'true');
  expect(mutations).toEqual([]);
});

test('receipt opens from its action, maps hashes independently and announces clipboard results', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(base);
  await page.getByRole('link', { name: 'Inspect full receipt', exact: true }).click();
  await expect(page.locator('#receipt')).toHaveAttribute('open', '');
  await expect(page.getByRole('link', { name: 'Open Inner Noir authorization in explorer' })).toHaveAttribute('href', proof.txs.inner.url);
  await expect(page.getByRole('link', { name: 'Open Outer fee-bump and event transaction in explorer' })).toHaveAttribute('href', proof.txs.outer.url);
  await expect(page.getByRole('link', { name: 'Open Separate merchant claim in explorer' })).toHaveAttribute('href', proof.txs.claim.url);
  await page.getByRole('button', { name: 'Copy Inner Noir authorization', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Inner Noir authorization copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(proof.txs.inner.hash);
  await page.evaluate(() => { Object.defineProperty(navigator.clipboard, 'writeText', { value: () => Promise.reject(new Error('Denied')) }); });
  await page.getByRole('button', { name: 'Copy Separate merchant claim', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Copy unavailable' })).toBeVisible();
  await page.locator('.technical-details > summary').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.receipt-facts')).toContainText('82496 stroops');
  await expect(page.locator('.receipt-facts')).toContainText('The outer ledger fee matched Velo’s report');
});

test('public proof fits all requested viewports and reduced motion disables the trace animation', async ({ page }) => {
  for (const [width, height] of [[1920,1080],[1440,1000],[1280,720],[1024,768],[768,1024],[390,844],[360,800],[320,740]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const signIn = page.getByRole('link', { name: 'Sign in', exact: true });
    await expect(signIn).toHaveAttribute('href', '/login');
    const purchase = page.locator('.purchase-hero');
    await expect(purchase.getByRole('heading', { level: 1 })).toHaveText('Give your agent a spending limit.');
    const receipt = purchase.getByRole('article', { name: 'Recorded QuickSignal purchase receipt' });
    await expect(receipt.locator('time')).toHaveText('14 Nov 2026');
    await expect(receipt).toContainText('0.03 XLM');
    await expect(receipt).toContainText('0.10 XLM');
    await expect(receipt).toContainText('Verified in escrow');
    await expect(receipt.getByRole('link', { name: 'Testnet ledger 5,729,440' })).toHaveAttribute('href', /01067cca03fa5de9c03bdc401b999fa4b241c3677721ce98a57f66848ad304a2$/);
    for (const entry of [purchase.locator('.hero-description'), purchase.getByRole('link', { name: 'View the purchase record' }), purchase.getByRole('link', { name: 'Watch the purchase (1:53)' }), signIn]) {
      await expect(entry).toBeInViewport({ ratio: 1 });
    }
    if (width === 1280) await expect(receipt).toBeInViewport({ ratio: 1 });
    expect(await page.locator('#use-case').evaluate(el => Boolean(el.compareDocumentPosition(document.getElementById('proof')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    for (const tab of await page.getByRole('tab').all()) expect((await tab.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    for (const name of ['Over-cap refusal', 'Recovery rule', 'Authorization']) {
      await page.getByRole('tab', { name, exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('tab', { name: 'Over-cap refusal' }).click();
  expect(await page.locator('.flow-active').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('sign-in gives visitors a public path to the dated purchase and separate claim', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/login');
  await expect(page).toHaveTitle('AegisPay — Private Testnet sign-in');
  await page.getByRole('link', { name: 'View the purchase record' }).press('Enter');
  await expect(page).toHaveURL(base + '/#use-case');
  const purchase = page.locator('#use-case');
  await expect(purchase).toBeFocused();
  await expect(purchase).toContainText('14 November 2026 · Application purchase');
  await expect(purchase.getByRole('heading', { name: 'The QuickSignal purchase' })).toBeInViewport();
  await expect(purchase).toContainText('300,000 stroops');
  await expect(purchase).toContainText('15-minute access window');
  await expect(purchase).toContainText('ledger 5,729,654');
  await expect(purchase).toContainText('0.03 Testnet XLM');
  await expect(purchase).toContainText('raised its price to 0.04 XLM for future quotes');
  await expect(purchase.getByRole('link', { name: 'Purchase verification' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/docs/evidence/first-app-purchase-2026-11-14/report.md');
  await expect(purchase.getByRole('link', { name: 'Merchant claim verification' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/docs/evidence/merchant-claim-2026-11-14/report.md');
  expect(requests).toEqual([]);
});

test('public home and sign-in open the captioned Finals recording without an account', async ({ page }) => {
  const unexpected: string[] = [];
  const response = await page.request.get(base + '/media/aegispay-finals.en.vtt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^text\/vtt\b/);
  expect(await response.text()).toMatch(/^WEBVTT\n/);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin !== new URL(base).origin || url.pathname.startsWith('/api/') || !['GET', 'HEAD'].includes(request.method())) {
      unexpected.push(request.method() + ' ' + url.pathname);
    }
  });
  for (const [path, width, height] of [['/', 1280, 720], ['/login', 390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(base + path);
    await page.getByRole('link', { name: 'Watch the purchase (1:53)' }).press('Enter');
    await expect(page).toHaveURL(base + '/watch');
    await expect(page).toHaveTitle('QuickSignal purchase walkthrough · AegisPay');
    await expect(page.locator('#video-context')).toContainText('14 November, Gemini paid 0.03 Testnet XLM');
    await expect(page.locator('#video-context')).toContainText('earlier 7 November');
    const video = page.getByLabel('QuickSignal purchase walkthrough', { exact: true });
    await expect(video).toHaveAttribute('controls', '');
    await expect(video).toHaveAttribute('playsinline', '');
    await expect(video).toHaveAttribute('preload', 'metadata');
    await expect(video).toHaveAttribute('poster', '/media/aegispay-finals-poster.jpg');
    await expect(video).toHaveAttribute('src', '/media/aegispay-finals.mp4');
    const captions = video.locator('track[kind="captions"][srclang="en"]');
    await expect(captions).toHaveAttribute('label', 'English');
    await captions.evaluate(element => { (element as HTMLTrackElement).track.mode = 'showing'; });
    await expect.poll(() => captions.evaluate(element => (element as HTMLTrackElement).track.cues?.length)).toBe(20);
    const cues = await captions.evaluate(element => Array.from((element as HTMLTrackElement).track.cues ?? [], cue => ({
      start: cue.startTime, end: cue.endTime, text: (cue as VTTCue).text,
    })));
    expect(cues.find(cue => cue.start < 69 && cue.end > 69)?.text).toContain('Velo reported success. AegisPay independently checked');
    await expect(page.getByRole('link', { name: 'Download the MP4' })).toHaveAttribute('href', '/media/aegispay-finals.mp4');
    await expect.poll(() => video.evaluate(node => Math.round((node as HTMLVideoElement).duration))).toBe(113);
    await video.evaluate(async node => { const player = node as HTMLVideoElement; player.muted = true; await player.play(); });
    await expect.poll(() => video.evaluate(node => (node as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
    await video.evaluate(node => (node as HTMLVideoElement).pause());
    const transcript = page.locator('details.watch-transcript');
    await transcript.locator('summary').press('Enter');
    await expect(transcript).toHaveAttribute('open', '');
    await expect(transcript.getByRole('heading', { level: 2 })).toHaveCount(7);
    await expect(transcript).toContainText('It paid out 0.03 Testnet XLM and brought the pending balance to zero.');
    expect((await transcript.locator('p').allTextContents()).join(' ')).toBe(cues.map(cue => cue.text).join(' '));
    await transcript.locator('summary').press('Enter');
    await page.getByRole('link', { name: 'Purchase transcript (0:31)' }).click();
    await expect(transcript).toHaveAttribute('open', '');
    await expect(page.locator('#transcript-00-31')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole('link', { name: 'Read the purchase record' }).press('Enter');
    await expect(page).toHaveURL(base + '/#use-case');
  }
  expect(unexpected).toEqual([]);
});

test('saved receipt anchors resolve to the selected historical record', async ({ page }) => {
  await page.goto(base + '/?proof=refusal&boundary=velo#receipt');
  await expect(page.locator('#receipt')).toContainText('AgentNotAuthorized');
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await page.goto(base + '/?proof=authorization#receipt');
  await expect(page.locator('details#receipt')).toHaveAttribute('open', '');
  await expect(page.getByRole('link', { name: 'Open Inner Noir authorization in explorer' })).toBeVisible();
  await page.getByRole('tab', { name: 'Recovery rule' }).click();
  await expect(page.locator('#receipt')).toContainText('Checking an unresolved payment');
  await expect(page.locator('details#receipt')).toHaveCount(0);
});

test('sign-in accepts the first role and token after a slow script load', async ({ page }) => {
  let startScripts!: () => void;
  const scriptsReady = new Promise<void>(resolve => { startScripts = resolve; });
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async route => {
    await scriptsReady;
    await route.continue();
  });
  const role = page.getByRole('combobox', { name: 'Role', exact: true });
  const token = page.getByLabel('Access token');
  const submit = page.getByRole('button', { name: 'Sign in', exact: true });
  try {
    await page.goto(base + '/login', { waitUntil: 'commit' });
    await expect(role).toBeDisabled();
    await expect(token).toBeDisabled();
    await expect(submit).toBeDisabled();
  } finally {
    startScripts();
  }
  await expect(role).toBeEnabled();
  await expect(token).toBeEnabled();
  await expect(submit).toBeEnabled();
  await page.route('**/api/session', route => route.fulfill({ status: 401, json: {} }));
  await role.selectOption('merchant');
  await token.fill('synthetic-sign-in-check');
  const request = page.waitForRequest(r => r.method() === 'POST' && new URL(r.url()).pathname === '/api/session');
  await submit.click();
  expect((await request).postDataJSON()).toEqual({ role: 'merchant', token: 'synthetic-sign-in-check' });
  await expect(token).toBeFocused();
});

test('private access preserves request contract and navigates to authenticated product console', async ({ page }) => {
  let accepted = false;
  const submitted: unknown[] = [];
  const unhandled: string[] = [];
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/v1/state') {
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ role: 'merchant', network: 'testnet', offers: [], claims: [], walletOperations: [] }) });
      return;
    }
    if (path !== '/api/session') { unhandled.push(path); await route.abort('blockedbyclient'); return; }
    submitted.push(route.request().postDataJSON());
    await route.fulfill({ status: accepted ? 201 : 403, contentType: 'application/json', body: JSON.stringify(accepted ? { ok: true } : { error: { message: 'Access token not accepted' } }) });
  });
  await page.goto(base + '/login');
  await page.getByRole('combobox', { name: 'Role', exact: true }).selectOption('merchant');
  await page.getByLabel('Access token').fill('synthetic-ui-test-token');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('.login-error')).toHaveText('Access token not accepted');
  await expect(page.getByLabel('Access token')).toHaveValue('');
  accepted = true;
  await page.getByLabel('Access token').fill('synthetic-ui-test-token');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(base + '/app');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Merchant console');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('synthetic-ui-test-token');
  expect(submitted).toEqual([{ role: 'merchant', token: 'synthetic-ui-test-token' }, { role: 'merchant', token: 'synthetic-ui-test-token' }]);
  expect(unhandled).toEqual([]);
});
