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
  await page.getByRole('link', { name: 'Explore the verified proof' }).click();
  await expect(page.locator('.amount')).toContainText('0.03');
  await expect(page.locator('.cap-label')).toContainText('0.10 XLM');
  await expect(page.locator('.policy-expiry')).toContainText('Historical policy expired');
  await expect(page.locator('.instrument-bottom')).toContainText('Separate from the 14 November model purchase');
  await page.getByRole('button', { name: 'Inspect Noir boundary' }).click();
  await expect(page.locator('.boundary-copy')).toContainText('The agent signed the invocation. Noir enforced');
  await page.getByRole('tab', { name: 'Over-cap refusal' }).click();
  await expect(page.locator('.amount')).toContainText('0.12');
  await expect(page.locator('.decision-title')).toHaveText('No payment submitted.');
  await expect(page.getByRole('link', { name: 'Inspect simulation evidence' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/' + proof.evidencePath);
  await expect(page.getByRole('link', { name: 'Inspect full receipt' })).toHaveCount(0);
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await page.getByRole('button', { name: 'Inspect Intent boundary' }).click();
  await expect(page.locator('.boundary-copy')).toContainText('0.12 Testnet XLM');
  await page.getByRole('button', { name: 'Inspect Velo boundary' }).click();
  await expect(page.locator('.boundary-copy')).toContainText('Nothing was signed, sponsored or submitted');
  await expect(page.getByRole('button', { name: 'Inspect Velo boundary' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('button', { name: 'Inspect Velo boundary' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.boundary-copy')).toContainText('Nothing was signed, sponsored or submitted');
  expect(mutations).toEqual([]);
});

test('tabs support keyboard navigation and recovery never offers another payment', async ({ page }) => {
  await page.goto(base);
  await page.getByRole('link', { name: 'Focus the evidence' }).press('Enter');
  await expect(page.getByRole('tab', { name: 'Authorization', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Over-cap refusal' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'Recovery rule' })).toBeFocused();
  await expect(page.locator('.trace-caption')).toContainText('not executed');
  await expect(page.locator('.decision-description')).toContainText('No recovery run is claimed');
  await page.getByRole('button', { name: 'Read recovery rule' }).click();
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
  await expect(page.locator('.receipt-facts')).toContainText('not a general cost');
});

test('public proof fits all requested viewports and reduced motion disables the trace animation', async ({ page }) => {
  for (const [width, height] of [[1440,1000],[1280,720],[768,1024],[390,844],[320,740]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.getByRole('link', { name: /Open the Testnet application/ })).toBeInViewport();
    if (width === 1280) expect(await page.locator('.instrument').evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(height);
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
  await page.getByRole('link', { name: 'View the recorded public proof' }).click();
  await expect(page).toHaveURL(base + '/#proof');
  await page.getByRole('link', { name: '14 November model purchase' }).click();
  await expect(page).toHaveURL(base + '/#use-case');
  const purchase = page.locator('#use-case');
  await expect(purchase).toContainText('Recorded app purchase · 14 Nov 2026');
  await expect(purchase.locator('.task-prompt')).toContainText('Example task');
  await expect(purchase).toContainText('0.03 Testnet XLM');
  await expect(purchase).toContainText('Future QuickSignal quotes were set to 0.04 XLM');
  await expect(purchase.getByRole('link', { name: 'Purchase verification' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/docs/evidence/first-app-purchase-2026-11-14/report.md');
  await expect(purchase.getByRole('link', { name: 'Merchant claim verification' })).toHaveAttribute('href', proof.githubRepo + '/blob/main/docs/evidence/merchant-claim-2026-11-14/report.md');
  expect(requests).toEqual([]);
});

test('saved receipt anchors resolve to the selected historical record', async ({ page }) => {
  await page.goto(base + '/?proof=refusal&boundary=velo#receipt');
  await expect(page.locator('#receipt')).toContainText('AgentNotAuthorized');
  await expect(page.locator('details#receipt')).toHaveCount(0);
  await page.goto(base + '/?proof=authorization#receipt');
  await expect(page.locator('details#receipt')).toHaveAttribute('open', '');
  await expect(page.getByRole('link', { name: 'Open Inner Noir authorization in explorer' })).toBeVisible();
  await page.getByRole('tab', { name: 'Recovery rule' }).click();
  await expect(page.locator('#receipt')).toContainText('One operation survives the timeout');
  await expect(page.locator('details#receipt')).toHaveCount(0);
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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your terms. Your claim.');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('synthetic-ui-test-token');
  expect(submitted).toEqual([{ role: 'merchant', token: 'synthetic-ui-test-token' }, { role: 'merchant', token: 'synthetic-ui-test-token' }]);
  expect(unhandled).toEqual([]);
});
