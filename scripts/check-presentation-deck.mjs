/* global document, window */
// Exercise the standalone deck offline at phone, laptop and projector sizes.
import assert from 'node:assert/strict';
import console from 'node:console';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packagePath = resolve(root, process.env.PLAYWRIGHT_PACKAGE_PATH || 'node_modules/@playwright/test/package.json');
const pkg = JSON.parse(await readFile(packagePath, 'utf8'));
assert.equal(pkg.name, '@playwright/test');
assert.equal(pkg.version, '1.65.0');
const { chromium, expect } = createRequire(packagePath)('@playwright/test');

const markdown = await readFile(resolve(root, 'docs/submission/pitch-deck.md'), 'utf8');
const notesFormat = /^## Slide (\d+) — (.+)\r?\n\r?\n\*\*(\d+:\d{2})–(\d+:\d{2}) · (\d+) seconds\*\*\r?\n\r?\n([^\r\n]+)/gm;
const notes = [...markdown.matchAll(notesFormat)];
assert.equal(notes.length, 8);

function secondsAt(clock) {
  const [minutes, seconds] = clock.split(':').map(Number);
  return minutes * 60 + seconds;
}

const browser = await chromium.launch(process.env.DECK_BROWSER_EXECUTABLE ? { executablePath: process.env.DECK_BROWSER_EXECUTABLE } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [], externalRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    if (route.request().url().startsWith('file:')) return route.continue();
    externalRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto(pathToFileURL(resolve(root, 'docs/submission/deck.html')).href);
  await page.evaluate(() => document.fonts.ready);
  const slides = page.locator('main .slide');
  await expect(slides).toHaveCount(notes.length);
  let scheduledSeconds = 0;
  const timings = [];
  for (const [index, [, number, title, start, end, duration, speech]] of notes.entries()) {
    assert.equal(Number(number), index + 1);
    assert.equal(secondsAt(start), scheduledSeconds);
    assert.equal(secondsAt(end) - scheduledSeconds, Number(duration));
    scheduledSeconds = secondsAt(end);
    const slide = slides.nth(index);
    await expect(slide.locator('h1, h2')).toHaveText(title);
    await expect(slide.locator('.notes')).toHaveAttribute('data-seconds', duration);
    await expect(slide.locator('.notes h3')).toHaveText(start + '–' + end + ' · ' + duration + ' seconds');
    await expect(slide.locator('.notes p')).toHaveText(speech);
    timings.push({ slide: index + 1, start, end, seconds: Number(duration), words: speech.split(/\s+/u).length });
  }
  assert.equal(scheduledSeconds, 300);
  const player = 'https://aegispay-live.vercel.app/watch';
  for (const slide of [slides.first(), slides.last()]) {
    await expect(slide.getByRole('link', { name: /Finals video/i })).toHaveAttribute('href', player);
  }

  const firstNote = slides.first().locator('.notes');
  const notesButton = page.locator('#notes-toggle');
  const questions = page.getByRole('dialog', { name: 'Three-minute Q&A', includeHidden: true });
  await expect(firstNote).toBeHidden();
  await page.keyboard.press('n');
  await expect(firstNote).toBeVisible();
  await expect(notesButton).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(firstNote).toBeHidden();
  await page.locator('#qa-toggle').click();
  await expect(questions).toBeVisible();
  await expect(questions.locator('dt').first()).toBeVisible();
  await page.locator('#qa-close').click();
  await expect(questions).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(100);
  await page.locator('#next').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await page.locator('#prev').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(100);

  const viewports = [];
  for (const [width, height] of [[390, 844], [1024, 768], [1280, 720], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    if (width >= 761) {
      await expect.poll(async () => {
        const box = await slides.first().boundingBox();
        return box.y + box.height <= height + 1;
      }).toBe(true);
    }
    viewports.push({ width, height });
  }

  await notesButton.click();
  await page.locator('#qa-toggle').click();
  await page.emulateMedia({ media: 'print' });
  for (const locator of [firstNote, questions, notesButton]) await expect(locator).toBeHidden();
  assert.deepEqual(errors, []);
  assert.deepEqual(externalRequests, []);
  const result = {
    status: 'passed', playwright: pkg.version, browser: browser.version(), slides: notes.length,
    scheduledSeconds, notesWords: timings.reduce((sum, item) => sum + item.words, 0), timings, viewports,
    controls: ['notes button', 'N', 'Escape', 'Q&A open/close', 'previous/next', 'arrow keys', 'print exclusion'],
    pageErrors: errors, externalRequests,
  };
  if (process.env.DECK_CHECK_DIR) {
    await mkdir(process.env.DECK_CHECK_DIR, { recursive: true });
    await writeFile(resolve(process.env.DECK_CHECK_DIR, 'presenter-validation.json'), JSON.stringify(result, null, 2) + '\n');
  }
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
