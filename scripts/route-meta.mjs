// Per-route link previews for a static SPA.
//
// Crawlers (WeChat, iMessage, Slack, Twitter) never run the React bundle, so
// they only see the first bytes of HTML the server hands them. Vite emits a
// single dist/index.html, which means every URL used to share the home card.
// This script copies the built shell to dist/<route>/index.html and swaps the
// title / description / canonical / Open Graph / Twitter values for that route.
// public/_redirects pins the route to its own file so Cloudflare Pages serves
// it instead of the SPA fallback.
//
// Run automatically by `npm run build`; safe to run twice.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://the-thinking-lab.pages.dev';
const IMAGE = `${SITE}/og/cover.jpg`;

const routes = [
  {
    dir: 'wisdom',
    title: 'Words of Wisdom — The Thinking Lab',
    description:
      '精选五位人物的英文原句与中文译文：乔布斯、马斯克、纳瓦尔、芒格、C 罗。点开人物即可阅读、复制。',
  },
];

const shell = readFileSync(join('dist', 'index.html'), 'utf8');

function setAttr(html, pattern, value, label) {
  if (!pattern.test(html)) throw new Error(`route-meta: no ${label} tag in dist/index.html`);
  return html.replace(pattern, (_match, before, after) => `${before}${value}${after}`);
}

/** Match <meta name="x" content="…"> across line breaks, keeping the attributes. */
function metaPattern(key) {
  return new RegExp(`(<meta\\s+${key}\\s+content=")[^"]*(")`);
}

/** Swap every tag that a crawler reads, leaving the rest of the shell intact. */
function withMeta(html, { title, description, url }) {
  let out = html;
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = setAttr(out, metaPattern('name="description"'), description, 'description');
  out = setAttr(out, /(<link rel="canonical" href=")[^"]*(")/, url, 'canonical');
  out = setAttr(out, metaPattern('property="og:title"'), title, 'og:title');
  out = setAttr(out, metaPattern('property="og:description"'), description, 'og:description');
  out = setAttr(out, metaPattern('property="og:url"'), url, 'og:url');
  out = setAttr(out, metaPattern('name="twitter:title"'), title, 'twitter:title');
  out = setAttr(out, metaPattern('name="twitter:description"'), description, 'twitter:description');
  out = setAttr(out, metaPattern('property="og:image"'), IMAGE, 'og:image');
  out = setAttr(out, metaPattern('name="twitter:image"'), IMAGE, 'twitter:image');
  return out;
}

for (const route of routes) {
  const html = withMeta(shell, { ...route, url: `${SITE}/${route.dir}` });
  const target = join('dist', route.dir);
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'index.html'), html);
  console.log(`route-meta: wrote dist/${route.dir}/index.html`);
}