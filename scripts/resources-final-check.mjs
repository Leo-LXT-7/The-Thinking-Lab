/**
 * Final verification for the English Resources module.
 * Run after `npm run build` and with `npm run preview` on 4173.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4173';
const shotDir = path.join(process.cwd(), 'delivery-check');
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const executablePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));
if (!executablePath) throw new Error('Could not find Chrome or Edge');

fs.mkdirSync(shotDir, { recursive: true });
for (const entry of fs.readdirSync(shotDir)) {
  fs.rmSync(path.join(shotDir, entry), { recursive: true, force: true });
}

const failures = [];
const checks = [];
const consoleErrors = [];

function check(condition, label, detail = '') {
  checks.push({ ok: Boolean(condition), label, detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!condition) failures.push(label);
}

function makePage(browser, viewport) {
  return browser.newPage({ viewport }).then((page) => {
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
    page.on('requestfailed', (request) => {
      if (request.url().startsWith(base) && request.failure()?.errorText !== 'net::ERR_ABORTED') {
        consoleErrors.push(`requestfailed: ${request.url()}`);
      }
    });
    page.on('response', (response) => {
      if (response.url().startsWith(base) && response.status() >= 400) {
        consoleErrors.push(`http ${response.status()}: ${response.url()}`);
      }
    });
    return page;
  });
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

function parseRgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1].split(',').map((v) => Number.parseFloat(v.trim()));
  return parts.slice(0, 3);
}

function ratio(foreground, background) {
  const lum = (rgb) => {
    const channels = rgb.map((value) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const a = lum(foreground);
  const b = lum(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const browser = await chromium.launch({ executablePath, headless: true });

for (const viewport of [1440, 768, 390, 320]) {
  console.log(`\n— Viewport ${viewport} —`);
  const page = await makePage(browser, { width: viewport, height: viewport === 1440 ? 1000 : 900 });
  await page.goto(`${base}/resources`, { waitUntil: 'networkidle' });
  await page.screenshot({
    path: path.join(
      shotDir,
      viewport === 1440
        ? 'resources-desktop-1440.png'
        : viewport === 390
          ? 'resources-mobile-390.png'
          : `resources-${viewport}.png`,
    ),
    fullPage: true,
  });

  check((await page.locator('h1').innerText()) === 'English Resources', `${viewport}: exact H1`);
  check(
    (await page.locator('.page-lede').innerText()) ===
      'Better resources. Better English. Handpicked for curious learners.',
    `${viewport}: exact subtitle`,
  );
  check((await page.locator('.resource-card').count()) === 7, `${viewport}: seven cards`);
  check((await overflow(page)) <= 1, `${viewport}: no horizontal overflow`);

  if (viewport === 1440) {
    const metrics = await page.evaluate(() => {
      const card = document.querySelector('.resource-card');
      const desc = document.querySelector('.resource-description');
      const icon = document.querySelector('.resource-icon img');
      return {
        cardMinHeight: card ? getComputedStyle(card).minHeight : '',
        descSize: desc ? getComputedStyle(desc).fontSize : '',
        iconMax: icon ? getComputedStyle(icon).maxWidth : '',
        descColor: desc ? getComputedStyle(desc).color : '',
        cardBg: card ? getComputedStyle(card).backgroundColor : '',
      };
    });
    check(metrics.cardMinHeight === '160px', 'desktop card min-height is 160px', metrics.cardMinHeight);
    check(metrics.descSize === '14px', 'desktop description is 14px', metrics.descSize);
    check(metrics.iconMax === '40px', 'desktop icon max is 40px', metrics.iconMax);

    const fg = parseRgb(metrics.descColor);
    const bg = parseRgb(metrics.cardBg);
    const cr = fg && bg ? ratio(fg, bg) : 0;
    check(cr >= 4.5, 'description contrast meets WCAG AA', cr.toFixed(2));

    await page.locator('.skip-link').focus();
    let focused = false;
    for (let i = 0; i < 32; i += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => ({
        className: document.activeElement?.className ?? '',
        focusVisible: document.activeElement?.matches(':focus-visible') ?? false,
        outlineWidth: getComputedStyle(document.activeElement).outlineWidth,
        outlineStyle: getComputedStyle(document.activeElement).outlineStyle,
      }));
      if (String(state.className).includes('resource-card')) {
        focused = state.focusVisible;
        check(
          state.focusVisible && Number.parseFloat(state.outlineWidth) >= 2 && state.outlineStyle !== 'none',
          'resource card has a visible keyboard focus ring',
          `${state.outlineWidth} ${state.outlineStyle}`,
        );
        break;
      }
    }
    if (!focused) check(false, 'keyboard reaches a resource card');
  }

  if (viewport === 390) {
    const m = await page.evaluate(() => {
      const desc = document.querySelector('.resource-description');
      const icon = document.querySelector('.resource-icon img');
      return {
        descSize: desc ? getComputedStyle(desc).fontSize : '',
        iconMax: icon ? getComputedStyle(icon).maxWidth : '',
      };
    });
    check(m.descSize === '14px', 'mobile description is 14px', m.descSize);
    check(m.iconMax === '40px', 'mobile normal icon max is 40px', m.iconMax);
  }

  if (viewport <= 1000) {
    const m = await page.evaluate(() => {
      const fab = document.querySelector('.feedback-fab');
      const cards = [...document.querySelectorAll('.resource-card')];
      const fabRect = fab?.getBoundingClientRect();
      const overlaps = cards.some((card) => {
        const r = card.getBoundingClientRect();
        return (
          fabRect &&
          fabRect.left < r.right &&
          fabRect.right > r.left &&
          fabRect.top < r.bottom &&
          fabRect.bottom > r.top
        );
      });
      return {
        fabPosition: fab ? getComputedStyle(fab).position : '',
        overlaps,
      };
    });
    check(
      m.fabPosition === 'static',
      `${viewport}: feedback button is in flow, not overlay`,
      m.fabPosition,
    );
    check(!m.overlaps, `${viewport}: feedback button does not overlap any resource card`);
  }

  await page.close();
}

console.log('\n— Resource links —');
const api = await browser.newContext().then((context) => context.request);
const links = await browser
  .newPage()
  .then(async (page) => {
    await page.goto(`${base}/resources`, { waitUntil: 'networkidle' });
    const result = await page.locator('.resource-card').evaluateAll((cards) =>
      cards.map((card) => ({
        name: card.querySelector('.resource-name')?.textContent?.trim() ?? '',
        href: card.getAttribute('href') ?? '',
        target: card.getAttribute('target') ?? '',
        rel: card.getAttribute('rel') ?? '',
      })),
    );
    await page.close();
    return result;
  });

check(links.every(({ href }) => href.startsWith('https://')), 'all resource links use HTTPS');
check(
  links.every(({ target, rel }) => target === '_blank' && rel.includes('noopener') && rel.includes('noreferrer')),
  'all cards open safely in a new tab',
);

for (const link of links) {
  let status = 0;
  let finalUrl = link.href;
  try {
    const response = await api.get(link.href, {
      timeout: 25000,
      maxRedirects: 12,
      failOnStatusCode: false,
      headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36' },
    });
    status = response.status();
    finalUrl = response.url();
  } catch (error) {
    status = -1;
    finalUrl = String(error);
  }
  check(status >= 200 && status < 400, `link ${link.name}`, `${status} ${finalUrl}`);
}

check(consoleErrors.length === 0, 'no console, page or resource errors', consoleErrors.join(' | '));

fs.writeFileSync(
  path.join(shotDir, 'summary.json'),
  JSON.stringify({ checks, failures, consoleErrors, links }, null, 2),
  'utf8',
);

await browser.close();
console.log(`\n${checks.length - failures.length}/${checks.length} checks passed.`);
if (failures.length) process.exitCode = 1;
