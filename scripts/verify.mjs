/**
 * Browser verification for The Thinking Lab.
 * Requires the production preview server on http://127.0.0.1:4173
 * and a local Chrome install. Run: node scripts/verify.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4173';
const shotDir = path.join(process.cwd(), '.screenshots');
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));
if (!executablePath) throw new Error('Could not find Chrome or Edge for verification');

// Clear the screenshot folder instead of deleting it: on Windows a folder held
// open by Explorer/another app cannot be removed and would fail with EBUSY.
fs.mkdirSync(shotDir, { recursive: true });
for (const entry of fs.readdirSync(shotDir)) {
  fs.rmSync(path.join(shotDir, entry), { recursive: true, force: true });
}

const failures = [];
const consoleErrors = [];

function check(condition, label, detail = '') {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!condition) failures.push(label);
}

const browser = await chromium.launch({ executablePath, headless: true });

async function makePage(viewport) {
  const page = await browser.newPage({ viewport });
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    if (
      request.url().startsWith(base) &&
      request.failure()?.errorText !== 'net::ERR_ABORTED'
    ) {
      consoleErrors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ''}`);
    }
  });
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) {
      consoleErrors.push(`http ${response.status()}: ${response.url()}`);
    }
  });
  return page;
}

async function overflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

async function brokenImages(page) {
  return page.evaluate(() =>
    [...document.images]
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src),
  );
}

/* ------------------------- desktop ------------------------- */
console.log('\n— Desktop 1440 —');
const page = await makePage({ width: 1440, height: 1000 });

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-home.png'), fullPage: true });
check((await page.locator('h1').innerText()).includes('Learn how'), 'home hero renders');
check((await page.locator('.site-nav a').count()) === 4, 'primary navigation has four links');
check((await page.locator('.part-row').count()) === 6, 'home lists all six parts');
check((await page.locator('.shelf-card').count()) === 5, 'home lists all five volumes');
check((await page.locator('.shelf-card-wide').count()) === 1, 'the odd fifth volume becomes a wide feature card');
check((await page.locator('.shelf-art').count()) === 5, 'every shelf card carries one English line');
check((await page.locator('.shelf-art-zh').count()) === 5, 'every shelf card carries one Chinese line');
const shelfTitles = await page.locator('.shelf-title').allTextContents();
check(
  shelfTitles.join('|') === 'Elon Musk|Steve Jobs|Naval Ravikant|Charlie Munger|Cristiano Ronaldo',
  'the shelf is titled by person, not by book',
  shelfTitles.join(' / '),
);
const wideSpan = await page.evaluate(() => {
  const grid = document.querySelector('.shelf-grid')?.getBoundingClientRect().width ?? 0;
  const card = document.querySelector('.shelf-card-wide')?.getBoundingClientRect().width ?? 0;
  return grid === 0 ? 0 : card / grid;
});
check(wideSpan > 0.96, 'the wide card spans the full shelf row', wideSpan.toFixed(2));
const shelfRatio = await page.evaluate(() => {
  const cover = document.querySelector('.shelf-cover img');
  if (!cover) return 0;
  return cover.getBoundingClientRect().width / cover.getBoundingClientRect().height;
});
check(Math.abs(shelfRatio - 4 / 3) < 0.03, 'shelf covers keep the 4:3 plate ratio', shelfRatio.toFixed(2));
check((await overflow(page)) <= 1, 'home has no horizontal overflow');
check((await brokenImages(page)).length === 0, 'home images load');
const homeAssetCheck = await page.evaluate(async () => {
  const urls = [...new Set([...document.images].map((image) => image.getAttribute('src')))].filter(Boolean);
  const results = await Promise.all(
    urls.map(async (url) => ({ url, ok: (await fetch(url)).ok })),
  );
  return results.filter((result) => !result.ok);
});
check(homeAssetCheck.length === 0, 'all book assets return 200');

/* ------------------- English Resources ------------------- */
await page.goto(`${base}/resources`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-resources.png'), fullPage: true });
check(
  (await page.locator('h1').innerText()).includes('English'),
  'resources hero renders',
);
check((await page.locator('.resource-card').count()) === 7, 'resources page lists seven cards');
const resourceCards = await page.locator('.resource-card').evaluateAll((cards) =>
  cards.map((card) => ({
    href: card.getAttribute('href') ?? '',
    target: card.getAttribute('target') ?? '',
    name: card.querySelector('.resource-name')?.textContent?.trim() ?? '',
  })),
);
check(
  resourceCards.every(({ href, target }) => href.startsWith('http') && target === '_blank'),
  'every resource card is a whole-card external link',
);
check(
  resourceCards.some(({ name }) => name === 'Gemini Notebook') &&
    resourceCards.some(({ name }) => name === '100LS'),
  'resources use the current product names',
  resourceCards.map(({ name }) => name).join(' / '),
);
check((await brokenImages(page)).length === 0, 'resource icons load');
check((await overflow(page)) <= 1, 'resources have no horizontal overflow');

/* -------------------- Words of Wisdom -------------------- */
await page.goto(`${base}/wisdom`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-wisdom.png'), fullPage: true });
check(
  (await page.locator('h1').innerText()) === 'Words of Wisdom',
  'wisdom hero uses the fixed title',
);
check((await page.locator('.wisdom-person').count()) === 5, 'wisdom page lists five people');
check((await page.locator('.wisdom-quote').count()) === 10, 'Jobs opens with ten passages');
check(
  (await page.locator('.wisdom-quote-zh').count()) === 10,
  'every passage carries a Chinese translation',
);
check((await overflow(page)) <= 1, 'wisdom page has no horizontal overflow');

await page.getByRole('tab', { name: 'Naval Ravikant' }).click();
await page.waitForTimeout(300);
check(
  (await page.locator('.wisdom-reader-head h2').innerText()) === 'Naval Ravikant',
  'choosing a person switches the reader',
);
check(
  (await page.locator('.wisdom-quote').count()) === 10 &&
    (await page.locator('.wisdom-quote-en').first().innerText()).includes('Seek wealth'),
  'Naval passages load without a page refresh',
);
await page.screenshot({ path: path.join(shotDir, 'desktop-wisdom-naval.png'), fullPage: true });

await page.getByRole('tab', { name: 'Cristiano Ronaldo' }).click();
await page.waitForTimeout(300);
check(
  (await page.locator('.wisdom-quote').count()) === 10,
  'Ronaldo also carries ten passages',
);
check((await overflow(page)) <= 1, 'wisdom page stays within the viewport after switching');

await page
  .locator('.site-nav')
  .getByRole('link', { name: 'Library', exact: true })
  .click();
await page.waitForURL('**/library');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(shotDir, 'desktop-library.png'), fullPage: true });
check((await page.locator('.library-feature').count()) === 5, 'library shows all five live books');
check((await page.locator('.upcoming-card').count()) === 0, 'library has no planned volume placeholder');
check((await overflow(page)) <= 1, 'library has no horizontal overflow');

await page.getByRole('link', { name: /Open the book/i }).first().click();
await page.waitForURL('**/book/the-mind-of-elon-musk');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(shotDir, 'desktop-book.png'), fullPage: true });
check((await page.locator('.part-item').count()) === 6, 'book detail lists six parts');
check((await page.locator('.chapter-list a').count()) === 39, 'book detail lists 39 chapters');
check((await page.locator('.theme-card').count()) === 3, 'book detail shows three themes');
check((await overflow(page)) <= 1, 'book detail has no horizontal overflow');

await page.goto(`${base}/read/the-mind-of-elon-musk`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-top.png') });
check((await page.locator('#reader-contents .np').count()) === 6, 'reader sidebar has six parts');
check((await page.locator('.reader-scope .part').count()) === 6, 'reader renders six book parts');
check((await page.locator('.reader-scope .ch').count()) === 39, 'reader renders 39 chapters');
check((await page.locator('.reader-scope .quote').count()) === 8, 'reader renders eight quotations');
check((await overflow(page)) <= 1, 'reader has no horizontal overflow');
const readerImages = await page.evaluate(async () => {
  const urls = [...new Set([...document.images].map((image) => image.getAttribute('src')))].filter(Boolean);
  const results = await Promise.all(
    urls.map(async (url) => ({ url, ok: (await fetch(url)).ok })),
  );
  return results.filter((result) => !result.ok);
});
check(readerImages.length === 0, 'reader images return 200');

await page.locator('#p3').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
// The reader listens for window scroll; nudge it so the assertion does not
// depend on how Playwright's instant scroll happens to be dispatched.
await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
await page.waitForTimeout(400);
check(
  (await page.locator('#reader-contents .np.on .np-title').innerText()) === 'How to Execute',
  'sidebar tracks the active part',
);
check(
  (await page.locator('#reader-contents .np-ch a').count()) === 7,
  'active part expands to its chapters',
);
check((await page.locator('.fab.show').count()) === 1, 'back-to-top control appears after scrolling');
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-part3.png') });

const progress = await page.evaluate(() =>
  JSON.parse(localStorage.getItem('ttl:progress:the-mind-of-elon-musk') || 'null'),
);
check(progress !== null && progress.percent > 10, 'reading progress is saved', progress ? `${progress.percent.toFixed(1)}%` : 'none');

await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
await page.waitForTimeout(900);
const progressAfterTop = await page.evaluate(() =>
  JSON.parse(localStorage.getItem('ttl:progress:the-mind-of-elon-musk') || 'null'),
);
check(
  progressAfterTop !== null && progressAfterTop.percent >= progress.percent - 0.5,
  'scrolling back to the start does not erase progress',
  progressAfterTop ? `${progressAfterTop.percent.toFixed(1)}%` : 'none',
);

await page.locator('#p3').scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
const scrollBeforeResume = await page.evaluate(() => window.scrollY);
await page.goto(`${base}/read/the-mind-of-elon-musk?resume=1`, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
const scrollAfterResume = await page.evaluate(() => window.scrollY);
check(
  Math.abs(scrollAfterResume - scrollBeforeResume) < 900 && scrollAfterResume > 1000,
  'resume restores the reading position',
  `${Math.round(scrollBeforeResume)} → ${Math.round(scrollAfterResume)}`,
);

await page.locator('#nightBtn').click();
await page.waitForTimeout(400);
check(
  await page.locator('.reader-scope').evaluate((element) => element.classList.contains('night')),
  'night reading mode toggles',
);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-night.png') });
await page.locator('#nightBtn').click();

await page.goto(`${base}/book/the-mind-of-elon-musk`, { waitUntil: 'networkidle' });
check((await page.locator('.resume-card').count()) === 1, 'book detail shows saved progress');
check(
  (await page.getByRole('link', { name: /Continue reading/i }).count()) >= 1,
  'book detail offers Continue reading',
);
await page.screenshot({ path: path.join(shotDir, 'desktop-book-progress.png') });

await page.goto(`${base}/does-not-exist`, { waitUntil: 'networkidle' });
check((await page.locator('.not-found').count()) === 1, 'unknown route renders the 404 page');

/* ---------------------- second volume ---------------------- */
await page.goto(`${base}/book/the-mind-of-steve-jobs`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-book-jobs.png'), fullPage: true });
check((await page.locator('.part-item').count()) === 5, 'Jobs detail lists five parts');
check((await page.locator('.chapter-list a').count()) === 18, 'Jobs detail lists 18 chapters');
check((await page.locator('.theme-card').count()) === 3, 'Jobs detail shows three themes');
check((await overflow(page)) <= 1, 'Jobs detail has no horizontal overflow');

await page.goto(`${base}/read/the-mind-of-steve-jobs`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-jobs.png') });
check((await page.locator('#reader-contents .np').count()) === 5, 'Jobs sidebar has five parts');
const jobsPartIds = await page.evaluate(() =>
  [...document.querySelectorAll('.reader-scope .part')].map((element) => element.id),
);
check(
  jobsPartIds.filter((id) => /^p\d$/.test(id)).length === 5,
  'Jobs reader renders five numbered parts',
  jobsPartIds.join(', '),
);
check(jobsPartIds.includes('conclusion'), 'Jobs reader includes the conclusion section');
check((await page.locator('.reader-scope .ch').count()) === 18, 'Jobs reader renders 18 chapters');
check((await overflow(page)) <= 1, 'Jobs reader has no horizontal overflow');

/* ---------------------- third volume ---------------------- */
await page.goto(`${base}/book/the-mind-of-naval-ravikant`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-book-naval.png'), fullPage: true });
check((await page.locator('.part-item').count()) === 6, 'Naval detail lists six parts');
check((await page.locator('.chapter-list a').count()) === 24, 'Naval detail lists 24 chapters');
check((await page.locator('.theme-card').count()) === 3, 'Naval detail shows three themes');
check((await overflow(page)) <= 1, 'Naval detail has no horizontal overflow');

await page.goto(`${base}/read/the-mind-of-naval-ravikant`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-naval.png') });
check((await page.locator('#reader-contents .np').count()) === 6, 'Naval sidebar has six parts');
check((await page.locator('.reader-scope .part').count()) === 6, 'Naval reader renders six parts');
check((await page.locator('.reader-scope .chap').count()) === 30, 'Naval reader renders 30 chapters');
check((await page.locator('.reader-scope .coda').count()) === 6, 'Naval reader keeps one conclusion per part');
check((await brokenImages(page)).length === 0, 'Naval reader images load');
check((await overflow(page)) <= 1, 'Naval reader has no horizontal overflow');

/* ---------------------- fourth volume ---------------------- */
await page.goto(`${base}/book/the-mind-of-charlie-munger`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-book-munger.png'), fullPage: true });
check((await page.locator('.part-item').count()) === 5, 'Munger detail lists five parts');
check((await page.locator('.chapter-list a').count()) === 20, 'Munger detail lists 20 chapters');
check((await page.locator('.theme-card').count()) === 3, 'Munger detail shows three themes');
check((await brokenImages(page)).length === 0, 'Munger detail images load');
check((await overflow(page)) <= 1, 'Munger detail has no horizontal overflow');

await page.goto(`${base}/read/the-mind-of-charlie-munger`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-munger.png') });
check((await page.locator('#reader-contents .np').count()) === 5, 'Munger sidebar has five parts');
check((await page.locator('.reader-scope .part').count()) === 5, 'Munger reader renders five parts');
check((await page.locator('.reader-scope .ch').count()) === 20, 'Munger reader renders 20 chapters');
check((await page.locator('.reader-scope .h3').count()) === 143, 'Munger reader renders 143 sections');
check((await page.locator('.reader-scope .reflect').count()) === 4, 'Munger reader keeps four closing reflections');
check((await page.locator('.reader-scope #end').count()) === 1, 'Munger reader ends with the conclusion');
check((await brokenImages(page)).length === 0, 'Munger reader images load');
check((await overflow(page)) <= 1, 'Munger reader has no horizontal overflow');
const mungerSidebar = await page.evaluate(() => {
  const titles = [...document.querySelectorAll('#reader-contents .np-title')];
  return titles.map((title) => Math.round(title.getBoundingClientRect().width));
});
check(
  mungerSidebar.every((width) => width > 180),
  'Munger sidebar titles keep a readable width',
  mungerSidebar.join(', '),
);

/* ---------------------- fifth volume ---------------------- */
await page.goto(`${base}/book/the-mind-of-cristiano-ronaldo`, { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(shotDir, 'desktop-book-ronaldo.png'), fullPage: true });
check((await page.locator('.part-item').count()) === 7, 'Ronaldo detail lists seven parts');
check((await page.locator('.chapter-list a').count()) === 35, 'Ronaldo detail lists 35 chapters');
check((await page.locator('.theme-card').count()) === 3, 'Ronaldo detail shows three themes');
check(
  !(await page.locator('.part-item').first().innerText()).includes('&amp;'),
  'Ronaldo part titles render their ampersands',
);
check((await brokenImages(page)).length === 0, 'Ronaldo detail images load');
check((await overflow(page)) <= 1, 'Ronaldo detail has no horizontal overflow');

await page.goto(`${base}/read/the-mind-of-cristiano-ronaldo`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shotDir, 'desktop-reader-ronaldo.png') });
check((await page.locator('#reader-contents .np').count()) === 7, 'Ronaldo sidebar has seven parts');
check(
  (await page.locator('#reader-contents .np-th img').count()) === 7,
  'Ronaldo sidebar pairs every part with a photograph',
);
check((await page.locator('.reader-scope .part').count()) === 7, 'Ronaldo reader renders seven parts');
check(
  (await page.locator('.reader-scope .part img.pimg').count()) === 7,
  'Ronaldo part openers carry seven photographs',
);
check((await page.locator('.reader-scope .ch').count()) === 35, 'Ronaldo reader renders 35 chapters');
check((await page.locator('.reader-scope .h3').count()) === 63, 'Ronaldo reader renders 63 sections');
check((await page.locator('.reader-scope .reflect').count()) === 7, 'Ronaldo reader keeps seven closing panels');
check((await page.locator('.reader-scope #end').count()) === 1, 'Ronaldo reader ends with the conclusion');
check((await brokenImages(page)).length === 0, 'Ronaldo reader images load');
check((await overflow(page)) <= 1, 'Ronaldo reader has no horizontal overflow');
const ronaldoSidebar = await page.evaluate(() => {
  const titles = [...document.querySelectorAll('#reader-contents .np-title')];
  return titles.map((title) => Math.round(title.getBoundingClientRect().width));
});
check(
  ronaldoSidebar.every((width) => width > 180),
  'Ronaldo sidebar titles keep a readable width',
  ronaldoSidebar.join(', '),
);

/* ------------------------- mobile ------------------------- */
console.log('\n— Mobile 390 —');
const mobile = await makePage({ width: 390, height: 844 });

await mobile.goto(`${base}/`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-home.png'), fullPage: true });
check((await overflow(mobile)) <= 1, 'mobile home has no horizontal overflow');

await mobile.goto(`${base}/library`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-library.png'), fullPage: true });
check((await overflow(mobile)) <= 1, 'mobile library has no horizontal overflow');

await mobile.goto(`${base}/resources`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-resources.png'), fullPage: true });
check((await mobile.locator('.resource-card').count()) === 7, 'mobile resources lists seven cards');
check((await overflow(mobile)) <= 1, 'mobile resources have no horizontal overflow');
check((await brokenImages(mobile)).length === 0, 'mobile resource icons load');

await mobile.goto(`${base}/wisdom`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-wisdom.png'), fullPage: true });
check((await mobile.locator('.wisdom-person').count()) === 5, 'mobile wisdom lists five people');
check((await overflow(mobile)) <= 1, 'mobile wisdom has no horizontal overflow');
const peopleScrollable = await mobile.evaluate(() => {
  const row = document.querySelector('.wisdom-people');
  return row ? row.scrollWidth > row.clientWidth : false;
});
check(peopleScrollable, 'mobile people row scrolls horizontally');
await mobile.getByRole('tab', { name: 'Charlie Munger' }).click();
await mobile.waitForTimeout(300);
check(
  (await mobile.locator('.wisdom-reader-head h2').innerText()) === 'Charlie Munger',
  'mobile switches person on tap',
);
await mobile.screenshot({ path: path.join(shotDir, 'mobile-wisdom-munger.png'), fullPage: true });

await mobile.goto(`${base}/book/the-mind-of-elon-musk`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-book.png'), fullPage: true });
check((await overflow(mobile)) <= 1, 'mobile book detail has no horizontal overflow');

await mobile.goto(`${base}/read/the-mind-of-elon-musk`, { waitUntil: 'networkidle' });
await mobile.waitForTimeout(400);
check(await mobile.locator('#menuBtn').isVisible(), 'mobile Contents button is visible');
await mobile.screenshot({ path: path.join(shotDir, 'mobile-reader-top.png') });
check((await overflow(mobile)) <= 1, 'mobile reader has no horizontal overflow');

await mobile.locator('#menuBtn').click();
await mobile.waitForTimeout(500);
check((await mobile.locator('.reader-scope.drawer').count()) === 1, 'mobile contents drawer opens');
await mobile.screenshot({ path: path.join(shotDir, 'mobile-reader-drawer.png') });

await mobile.locator('#reader-contents .np').nth(2).click();
await mobile.waitForTimeout(400);
check((await mobile.locator('.reader-scope.drawer').count()) === 0, 'mobile drawer closes after choosing a part');
const mobileScroll = await mobile.evaluate(() => window.scrollY);
check(mobileScroll > 1000, 'mobile navigates into the chosen part', `${Math.round(mobileScroll)}px`);
const mobileReaderState = await mobile.evaluate(() => ({
  p3Top: document.getElementById('p3')?.getBoundingClientRect().top ?? -1,
  headerTop: document.querySelector('.top')?.getBoundingClientRect().top ?? -1,
  hash: location.hash,
}));
check(
  Math.abs(mobileReaderState.p3Top - 76) < 140 && mobileReaderState.hash === '#p3',
  'mobile lands at the top of Part III',
  `p3 top ${Math.round(mobileReaderState.p3Top)}px`,
);
check(
  Math.abs(mobileReaderState.headerTop) < 1,
  'mobile reader header stays fixed',
  `top ${Math.round(mobileReaderState.headerTop)}px`,
);
await mobile.screenshot({ path: path.join(shotDir, 'mobile-reader-part3.png') });

await mobile.goto(`${base}/book/the-mind-of-charlie-munger`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-book-munger.png') });
check((await overflow(mobile)) <= 1, 'mobile Munger detail has no horizontal overflow');
check((await brokenImages(mobile)).length === 0, 'mobile Munger detail images load');

await mobile.goto(`${base}/read/the-mind-of-charlie-munger`, { waitUntil: 'networkidle' });
await mobile.waitForTimeout(400);
await mobile.screenshot({ path: path.join(shotDir, 'mobile-reader-munger.png') });
check((await overflow(mobile)) <= 1, 'mobile Munger reader has no horizontal overflow');
await mobile.locator('#menuBtn').click();
await mobile.waitForTimeout(400);
check((await mobile.locator('#reader-contents .np').count()) === 5, 'mobile Munger drawer lists five parts');
await mobile.screenshot({ path: path.join(shotDir, 'mobile-munger-drawer.png') });

await mobile.goto(`${base}/book/the-mind-of-cristiano-ronaldo`, { waitUntil: 'networkidle' });
await mobile.screenshot({ path: path.join(shotDir, 'mobile-book-ronaldo.png') });
check((await overflow(mobile)) <= 1, 'mobile Ronaldo detail has no horizontal overflow');
check((await brokenImages(mobile)).length === 0, 'mobile Ronaldo detail images load');

await mobile.goto(`${base}/read/the-mind-of-cristiano-ronaldo`, { waitUntil: 'networkidle' });
await mobile.waitForTimeout(400);
await mobile.screenshot({ path: path.join(shotDir, 'mobile-reader-ronaldo.png') });
check((await overflow(mobile)) <= 1, 'mobile Ronaldo reader has no horizontal overflow');
await mobile.locator('#menuBtn').click();
await mobile.waitForTimeout(400);
check((await mobile.locator('#reader-contents .np').count()) === 7, 'mobile Ronaldo drawer lists seven parts');
await mobile.screenshot({ path: path.join(shotDir, 'mobile-ronaldo-drawer.png') });

/* ------------------------- report ------------------------- */
check(consoleErrors.length === 0, 'no console, page, or network errors', consoleErrors.slice(0, 4).join(' | '));

await browser.close();

console.log(`\nScreenshots: ${path.relative(process.cwd(), shotDir)}`);
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed:`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log('\nAll checks passed.');

