/**
 * Extract a published book from its self-contained HTML at the repository root
 * into the platform's content layer.
 *
 *   node scripts/extract-book.mjs                       # the first book (default)
 *   node scripts/extract-book.mjs the-mind-of-steve-jobs
 *   node scripts/extract-book.mjs the-mind-of-steve-jobs --css
 *
 * `--css` also regenerates `src/reader/book.css`. That stylesheet is shared by
 * every book and is generated from the paper-edition reference book, so only
 * pass `--css` when the reference book's design itself changes.
 *
 * The original file is never modified. Outputs:
 *  - src/content/<slug>/meta.json
 *  - src/content/<slug>/cover.html
 *  - src/content/<slug>/parts/p1.html ... pN.html
 *  - src/content/<slug>/end.html
 *  - public/book-assets/<slug>/*.jpg
 *  - src/reader/book.css (only with --css)
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { BOOKS, bookForSlug } from './books.mjs';

const slug = process.argv[2] || 'the-mind-of-elon-musk';
const regenerateCss = process.argv.includes('--css');
const book = bookForSlug(slug);
const structure = ['v2', 'v3', 'v5'].includes(book.structure) ? book.structure : 'paper';

const root = process.cwd();
const sourcePath = path.join(root, book.file);
if (!fs.existsSync(sourcePath)) {
  throw new Error(`Source file not found: ${book.file}`);
}
const html = fs.readFileSync(sourcePath, 'utf8');

const contentDir = path.join(root, 'src', 'content', slug);
const partsDir = path.join(contentDir, 'parts');
const assetsDir = path.join(root, 'public', 'book-assets', slug);
const assetUrl = `/book-assets/${slug}`;

for (const dir of [contentDir, partsDir, assetsDir]) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const textOf = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const wordsIn = (s) => (textOf(s).match(/[A-Za-z'’]+/g) || []).length;
const countOf = (haystack, token) => haystack.split(token).length - 1;
/** Opening minus closing tag count; negative means stray closers. */
const deficit = (haystack, open, close) => countOf(haystack, open) - countOf(haystack, close);

/* ------------------------------------------------------------------ */
/* 0. v3 edition: rewrite the compiled markup into paper vocabulary    */
/* ------------------------------------------------------------------ */
// The compiled edition arrives in its own vocabulary (`block part`,
// `chapter`, `h3.sec`, `eyebrow`, `chap-num`, `badge`). Rather than shipping a
// fourth stylesheet, the extractor rewrites it into the paper edition's markup
// (`part`, `ch`, `h3`, `part-kicker`, `ch-kicker`, `h3 class="h3"`) so every
// volume shares one reader design. Only the "Editor's draft" badges are
// dropped; the editorial note on the cover records that fact instead.

const PART_NUMBER = { I: '1', II: '2', III: '3', IV: '4', V: '5', VI: '6', VII: '7' };

const stripBadges = (markup) => markup.replace(/\s*<span class="badge">[^<]*<\/span>/g, '');

function transformV3Chapter(markup, partNo) {
  const chapterNo = markup.match(/id="ch(\d+)"/)[1];
  let body = markup
    .slice(markup.indexOf('>') + 1)
    .replace(/<\/section>\s*$/, '')
    .trim();
  body = body
    .replace(/<div class="chap-num">([^<]*)<\/div>/, '<div class="ch-kicker">$1</div>')
    .replace(/<h3>([\s\S]*?)<\/h3>/, '<h2>$1</h2>')
    .replace(/<p class="subtitle">/, '<p class="chsub">')
    .replace(
      /<h3 class="sec"><span class="sec-num">([\s\S]*?)<\/span>/g,
      '<h3 class="h3"><span class="no">$1</span>',
    )
    .replace(/<h4 class="label">([\s\S]*?)<\/h4>/g, '<p class="lbl">$1</p>')
    .replace(/<ul>/g, '<ul class="ul">')
    .replace(/<p>/g, '<p class="tx">');
  body = body.replace(/(<h2>[\s\S]*?<\/h2>)/, '$1\n<div class="crule"></div>');
  body = body.replace('<p class="tx">', '<p class="tx dcap">');
  return `<article class="ch" id="p${partNo}c${chapterNo}">\n${body}\n</article>`;
}

function transformV3Part(markup, roman) {
  const partNo = PART_NUMBER[roman.toUpperCase()];
  let out = stripBadges(markup).replace(
    /<section class="chapter" id="ch\d+">[\s\S]*?<\/section>/g,
    (chapter) => transformV3Chapter(chapter, partNo),
  );
  out = out
    .replace(/<section class="block part" id="part-[iv]+">/, `<section class="part" id="p${partNo}">`)
    .replace('<div class="eyebrow">', '<div class="part-kicker">')
    .replace(/<p class="subtitle">/, '<p class="psub">')
    .replace(/(<h2>[\s\S]*?<\/h2>)/, '$1\n<div class="pring"></div>')
    .replace(
      /<section class="block reflection" id="([^"]+)">([\s\S]*?)<\/section>/g,
      (_, id, body) =>
        `<article class="reflect" id="${id}">${body.replace('<div class="eyebrow">', '<div class="k">').replace(/<p>/g, '<p class="tx">')}</article>`,
    )
    .replace(/<p>/g, '<p class="tx">');
  return out;
}

function transformV3(raw, assetUrl) {
  const source = stripBadges(raw);

  const coverMatch = source.match(/<section class="cover"(?: id="cover")?>([\s\S]*?)<\/section>/);
  if (!coverMatch) throw new Error('Could not find the cover block');
  const coverMarkup = coverMatch[0];
  const coverInner = coverMatch[1];
  const eyebrow = textOf(coverInner.match(/<div class="eyebrow">([\s\S]*?)<\/div>/)[1]);
  const heading = decode(coverInner.match(/<h1>([\s\S]*?)<\/h1>/)[1]).replace(/\s+/g, ' ').trim();
  const sub = coverInner.match(/<p class="sub">([\s\S]*?)<\/p>/)[1];
  const tagline = coverInner.match(/<p class="tagline">([\s\S]*?)<\/p>/)[1];

  const cover = `<section class="cover" id="cover">
  <p class="eyebrow">${eyebrow}</p>
  <h1>${heading.replace(/^The Mind of\s+/i, 'The Mind of<br>')}</h1>
  <p class="sub">${sub}</p>
  <figure class="hero"><img src="${assetUrl}/cover.jpg" alt="Charlie Munger" loading="eager"></figure>
  <p class="cap-en">${tagline}</p>
  <p class="ednote">The introduction, Part I and the conclusion were written for this edition; Parts II–V preserve the original drafts.</p>
</section>`;

  const introStart = source.indexOf('<section class="block intro" id="intro">');
  const introEnd = source.indexOf('</section>', introStart) + '</section>'.length;
  const introMarkup = source.slice(introStart, introEnd);
  const intro = `<article class="open" id="intro">${introMarkup
    .slice(introMarkup.indexOf('>') + 1, introMarkup.lastIndexOf('</section>'))
    .replace(/<div class="eyebrow">[\s\S]*?<\/div>\s*/, '')
    .replace(/<h2>([\s\S]*?)<\/h2>/, '<h3>$1</h3>')
    .replace(/<p class="subtitle">/, '<p class="lbl">')
    .replace(/<p>/g, '<p class="tx">')
    .replace('<p class="tx">', '<p class="tx dcap">')}</article>`;

  const conclusionStart = source.indexOf('<section class="block conclusion" id="conclusion">');
  const conclusionEnd = source.indexOf('</section>', conclusionStart) + '</section>'.length;
  const conclusionMarkup = source.slice(conclusionStart, conclusionEnd);
  const conclusion = `<article class="open" id="end">${conclusionMarkup
    .slice(conclusionMarkup.indexOf('>') + 1, conclusionMarkup.lastIndexOf('</section>'))
    .replace(/<div class="eyebrow">([\s\S]*?)<\/div>\s*/, '')
    .replace(/<h2>([\s\S]*?)<\/h2>/, '<h3>$1</h3>')
    .replace(/<p class="subtitle">/, '<p class="lbl">')
    .replace(/<p>/g, '<p class="tx">')}</article>`;

  const partMarks = [...source.matchAll(/<section class="block part" id="part-([iv]+)">/g)].map(
    (match) => ({ roman: match[1], index: match.index }),
  );
  const parts = partMarks.map((mark, i) => {
    const end = i + 1 < partMarks.length ? partMarks[i + 1].index : conclusionStart;
    return transformV3Part(source.slice(mark.index, end), mark.roman);
  });

  return [cover, intro, ...parts, conclusion].join('\n\n');
}


/* ------------------------------------------------------------------ */
/* 0b. v5 edition: workbook parts (principles + practice per part)      */
/* ------------------------------------------------------------------ */
// Volume Five shares the v3 compiled vocabulary, but each part ends with four
// review sections instead of one closing reflection. They are folded into a
// single closing panel so the reader keeps one "end of part" moment, and the
// four headings become sub-labels inside it.

function rewriteV5Section(markup) {
  return markup.replace(
    /<h3 class="sec"><span class="sec-num">([\s\S]*?)<\/span>([\s\S]*?)<\/h3>/g,
    (_, numberRaw, restRaw) => {
      const rest = restRaw.trim();
      const numbered = rest.match(/^(\d+\.)\s*([\s\S]*)$/);
      if (numbered) {
        return `<h3 class="h3"><span class="no">${numbered[1]}</span> ${numbered[2]}</h3>`;
      }
      const marker = numberRaw.replace(/<[^>]*>/g, '').trim() || '·';
      return `<h3 class="h3"><span class="no">${marker}</span> ${rest}</h3>`;
    },
  );
}

function rewriteV5Lists(markup) {
  return markup
    .replace(/<ul>/g, '<ul class="ul">')
    .replace(/<ol>/g, '<ol class="ol">')
    .replace(/<li>([\s\S]*?)<\/li>/g, (_, inner) => {
      const split = inner.match(/^<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/);
      if (split) {
        return `<li><span class="it"><b>${split[1]}</b></span><span class="ib">${split[2]}</span></li>`;
      }
      return `<li><span class="it">${inner}</span></li>`;
    });
}

function transformV5Chapter(markup, partNo) {
  const chapterNo = markup.match(/id="ch(\d+)"/)[1];
  let body = markup
    .slice(markup.indexOf('>') + 1)
    .replace(/<\/section>\s*$/, '')
    .trim();
  body = body
    .replace(/<div class="chap-num">([^<]*)<\/div>/, '<div class="ch-kicker">$1</div>')
    .replace(/<h3>([\s\S]*?)<\/h3>/, '<h2>$1</h2>')
    .replace(/<hr class="sep">\s*/g, '');
  body = rewriteV5Section(body)
    .replace(
      /<h4 class="label">(\d+\.)\s*([\s\S]*?)<\/h4>/g,
      '<h3 class="h3"><span class="no">$1</span> $2</h3>',
    )
    .replace(/<h4 class="label">([\s\S]*?)<\/h4>/g, '<p class="lbl">$1</p>');
  body = rewriteV5Lists(body).replace(/<p>/g, '<p class="tx">');
  body = body.replace(/(<h2>[\s\S]*?<\/h2>)/, '$1\n<div class="crule"></div>');
  body = body.replace('<p class="tx">', '<p class="tx dcap">');
  return `<article class="ch" id="p${partNo}c${chapterNo}">\n${body}\n</article>`;
}

function titleCaseTag(raw) {
  return textOf(raw)
    .toLowerCase()
    .replace(/(^|[\s·])([a-z])/g, (all, lead, letter) => lead + letter.toUpperCase());
}

function transformV5Reviews(reviews, roman) {
  if (reviews.length === 0) return '';
  let out = `<article class="reflect" id="refl-${roman.toLowerCase()}">\n`;
  for (const [index, body] of reviews.entries()) {
    const heading = body.match(
      /<h3 class="sec"><span class="sec-num">[\s\S]*?<\/span>([\s\S]*?)<\/h3>/,
    );
    const title = heading ? heading[1].replace(/^\s*·\s*/, '').trim() : '';
    out +=
      index === 0
        ? `<div class="k">${title}</div>\n`
        : `<h4 class="rh">${title}</h4>\n`;
    let content = heading ? body.replace(heading[0], '') : body;
    content = content
      .replace(/<h4 class="label">([\s\S]*?)<\/h4>/g, '<p class="lbl">$1</p>')
      .replace(/<p>/g, '<p class="tx">');
    content = rewriteV5Lists(content);
    out += `${content.trim()}\n`;
  }
  out += '</article>';
  return out;
}

function titleCasePhrase(raw) {
  const small = new Set(['of', 'and', 'the', 'to', 'in', 'a', 'an', 'on', 'for']);
  return raw
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && small.has(lower.replace(/[^a-z]/g, ''))) return lower;
      return lower.replace(/^[a-z]/, (letter) => letter.toUpperCase());
    })
    .join(' ');
}

function transformV5Part(markup, roman, partImage) {
  const partNo = PART_NUMBER[roman.toUpperCase()];
  const reviews = [
    ...markup.matchAll(/<section class="review">([\s\S]*?)<\/section>/g),
  ].map((match) => match[1]);
  let out = markup.replace(/<section class="review">[\s\S]*?<\/section>/g, '');
  out = out.replace(
    /<section class="chapter" id="ch\d+">[\s\S]*?<\/section>/g,
    (chapter) => transformV5Chapter(chapter, partNo),
  );
  out = out
    .replace(
      /<section class="block part" id="part-[iv]+">/,
      `<section class="part" id="p${partNo}">`,
    )
    .replace('<div class="eyebrow">', '<div class="part-kicker">')
    .replace(
      /<p class="ptag">([\s\S]*?)<\/p>/,
      (_, tag) => `<p class="psub">${titleCaseTag(tag)}</p>`,
    )
    .replace(/<h2>([\s\S]*?)<\/h2>/, (_, title) => `<h2>${titleCasePhrase(title)}</h2>`)
    .replace(/(<h2>[\s\S]*?<\/h2>)/, '$1\n<div class="pring"></div>')
    .replace(/<p>/g, '<p class="tx">')
    .trim();

  if (partImage) {
    const img = `<img class="pimg" src="${partImage.src}" alt="${partImage.alt}" style="object-position:${partImage.position}" loading="lazy">`;
    out = out.replace(/(<p class="psub">[\s\S]*?<\/p>)/, `$1\n${img}`);
  }

  const reflect = transformV5Reviews(reviews, roman);
  if (reflect) {
    out = out.replace(/<\/section>$/, `${reflect}\n</section>`);
  }
  return out;
}

function transformV5(raw, assetUrl) {
  const coverMatch = raw.match(/<section class="cover">([\s\S]*?)<\/section>/);
  if (!coverMatch) throw new Error('Could not find the cover block');
  const coverInner = coverMatch[1];
  const eyebrow = textOf(
    coverInner.match(/<div class="eyebrow">([\s\S]*?)<\/div>/)[1],
  );
  const heading = decode(coverInner.match(/<h1>([\s\S]*?)<\/h1>/)[1])
    .replace(/\s+/g, ' ')
    .trim();
  const sub = textOf(coverInner.match(/<p class="sub">([\s\S]*?)<\/p>/)[1]);
  const tagline = textOf(coverInner.match(/<p class="tagline">([\s\S]*?)<\/p>/)[1]);
  const noteRaw = textOf(
    coverInner.match(/<p class="note">([\s\S]*?)<\/p>/)[1],
  );
  // Keep the cover note to two sentences; the full editorial framing also
  // appears in the detail page intro, and a long note crowds the first screen.
  const note = noteRaw.split(/(?<=\.)\s+/).slice(0, 1).join(' ');
  const alt = heading.replace(/^The Mind of\s+/i, '');

  const cover = `<section class="cover" id="cover">
  <p class="eyebrow">${eyebrow}</p>
  <h1>${heading.replace(/^The Mind of\s+/i, 'The Mind of<br>')}</h1>
  <p class="sub">${sub}</p>
  <figure class="hero"><img src="${assetUrl}/cover.jpg" alt="${alt}" loading="eager"></figure>
  <p class="cap-en">${tagline}</p>
  <p class="ednote">${note}</p>
</section>`;

  const introStart = raw.indexOf('<section class="block intro" id="intro">');
  const introEnd = raw.indexOf('</section>', introStart) + '</section>'.length;
  const introMarkup = raw.slice(introStart, introEnd);
  const introTitleRaw = introMarkup.match(/<h2>([\s\S]*?)<\/h2>/)[1];
  const introTitle = textOf(introTitleRaw);
  let introBody = introMarkup
    .slice(introMarkup.indexOf('>') + 1, introMarkup.lastIndexOf('</section>'))
    .replace(/<div class="eyebrow">[\s\S]*?<\/div>\s*/, '')
    .replace(/<h2>[\s\S]*?<\/h2>\s*/, '');
  introBody = rewriteV5Section(introBody)
    .replace(/<p>/g, '<p class="tx">')
    .replace('<p class="tx">', '<p class="tx dcap">');
  const intro = `<article class="open" id="intro">
<h3>INTRODUCTION</h3>
<p class="lbl">${introTitle}</p>
${introBody.trim()}
</article>`;

  const conclusionStart = raw.indexOf(
    '<section class="block conclusion" id="conclusion">',
  );
  const conclusionEnd =
    raw.indexOf('</section>', conclusionStart) + '</section>'.length;
  const conclusionMarkup = raw.slice(conclusionStart, conclusionEnd);
  const conclusionTitle = textOf(
    conclusionMarkup.match(/<h2>([\s\S]*?)<\/h2>/)[1],
  );
  let conclusionBody = conclusionMarkup
    .slice(
      conclusionMarkup.indexOf('>') + 1,
      conclusionMarkup.lastIndexOf('</section>'),
    )
    .replace(/<div class="eyebrow">[\s\S]*?<\/div>\s*/, '')
    .replace(/<h2>[\s\S]*?<\/h2>\s*/, '');
  conclusionBody = rewriteV5Section(conclusionBody).replace(
    /<p>/g,
    '<p class="tx">',
  );
  const conclusion = `<article class="open" id="end">
<h3>CONCLUSION</h3>
<p class="lbl">${conclusionTitle}</p>
${conclusionBody.trim()}
</article>`;

  const partMarks = [
    ...raw.matchAll(/<section class="block part" id="part-([iv]+)">/g),
  ].map((match) => ({ roman: match[1], index: match.index }));
  const parts = partMarks.map((mark, i) => {
    const end = i + 1 < partMarks.length ? partMarks[i + 1].index : conclusionStart;
    const no = PART_NUMBER[mark.roman.toUpperCase()];
    const cfg = book.partImages?.[`p${no}`];
    const partImage = cfg
      ? { src: `${assetUrl}/part-${no}.jpg`, alt: cfg.alt, position: cfg.position }
      : null;
    return transformV5Part(raw.slice(mark.index, end), mark.roman, partImage);
  });

  return [cover, intro, ...parts, conclusion].join('\n\n');
}

const mainStart = html.indexOf('<main');
if (mainStart < 0) throw new Error('Could not find <main>');
const mainEnd = html.indexOf('</main>', mainStart);
if (mainEnd < 0) throw new Error('Could not find </main>');

let content;

if (structure === 'v3') {
  // The compiled edition writes its whole book straight into a bare <main>,
  // cover first and conclusion last, with no wrapper column and no in-body
  // contents page (the reader sidebar takes over navigation).
  const open = html.indexOf('<main>', mainStart);
  if (open < 0) throw new Error('Could not find a bare <main>');
  content = html.slice(open + '<main>'.length, mainEnd).trim();
  content = transformV3(content, assetUrl);
} else if (structure === 'v5') {
  const open = html.indexOf('<main>', mainStart);
  if (open < 0) throw new Error('Could not find a bare <main>');
  content = html.slice(open + '<main>'.length, mainEnd).trim();
  content = transformV5(content, assetUrl);
} else if (structure === 'v2') {
  // The reading-system edition writes straight into <main>, keeps an in-body
  // contents page (which the reader sidebar replaces), and ends with a footer
  // note that sits inside <main> but is the book's own closing block.
  const footerStart = html.indexOf('<footer class="foot">', mainStart);
  const bodyEnd = footerStart > 0 ? footerStart : mainEnd;
  const raw = html.slice(mainStart + '<main class="main">'.length, bodyEnd).trim();
  content = raw
    .replace(/<section class="toc" id="contents">[\s\S]*?<\/section>/, '')
    .trim();

  // Drop the wrapper closers that belonged to <main> rather than to a section.
  while (deficit(content, '<div', '</div>') < 0) {
    const stripped = content.replace(/<\/div>\s*$/, '').trim();
    if (stripped === content) break;
    content = stripped;
  }
} else {
  const colOpen = html.indexOf('<div class="col">', mainStart);
  if (colOpen < 0) throw new Error('Could not find .col');
  const contentStart = colOpen + '<div class="col">'.length;
  content = html.slice(contentStart, mainEnd).replace(/<\/div>\s*$/, '').trim();
}

/* ------------------------------------------------------------------ */
/* 2. Extract images, dedupe by hash, rewrite srcs                     */
/* ------------------------------------------------------------------ */
const savedImages = new Map(); // sha1 -> filename
let extraImageIndex = 0;

function saveDataImage(dataUri, preferredName) {
  const match = dataUri.match(/^data:image\/([a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const ext = mime === 'jpeg' ? 'jpg' : mime;
  const buffer = Buffer.from(match[2], 'base64');
  const hash = crypto.createHash('sha1').update(buffer).digest('hex');
  if (savedImages.has(hash)) return savedImages.get(hash);
  const name = `${preferredName || `image-${++extraImageIndex}`}.${ext}`;
  fs.writeFileSync(path.join(assetsDir, name), buffer);
  savedImages.set(hash, name);
  return name;
}

function filenameForDataUri(dataUri) {
  const match = dataUri.match(/^data:image\/([a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
  if (!match) return null;
  const hash = crypto
    .createHash('sha1')
    .update(Buffer.from(match[2], 'base64'))
    .digest('hex');
  return savedImages.get(hash) || null;
}

// Cover image
const coverSectionRaw = content.match(/<section class="cover" id="cover">[\s\S]*?<\/section>/)?.[0] || '';
const coverImgRaw = coverSectionRaw.match(/<img\b[^>]*>/)?.[0] || '';
const coverData = coverImgRaw.match(/src="(data:image\/[^"]+)"/)?.[1];
let coverFilename = coverData ? saveDataImage(coverData, 'cover') : null;

// The compiled edition keeps its cover photograph outside the HTML, next to
// the source file; copy it into the asset folder so the pipeline stays declarative.
if ((structure === 'v3' || structure === 'v5') && !coverFilename) {
  const coverSourceName = book.file.replace(/\.html$/, '') + '-cover.jpg';
  const coverSourcePath = path.join(root, coverSourceName);
  if (!fs.existsSync(coverSourcePath)) {
    throw new Error(`Missing cover photograph: ${coverSourceName}`);
  }
  fs.copyFileSync(coverSourcePath, path.join(assetsDir, 'cover.jpg'));
  coverFilename = 'cover.jpg';
}

// Part photographs declared in `books.mjs` (currently the v5 workbook). Each
// part gets one real photograph, copied next to the cover.
if (book.partImages) {
  for (const [id, cfg] of Object.entries(book.partImages)) {
    const partSourcePath = path.join(root, cfg.file);
    if (!fs.existsSync(partSourcePath)) {
      throw new Error(`Missing part photograph: ${cfg.file}`);
    }
    fs.copyFileSync(partSourcePath, path.join(assetsDir, `part-${id.slice(1)}.jpg`));
  }
}

// Part images (the hero image inside each Part opener)
const partSectionRegex = /<section class="part" id="(p\d)">[\s\S]*?<\/section>/g;
for (const section of content.matchAll(partSectionRegex)) {
  const id = section[1];
  const imgTag = section[0].match(/<img\b[^>]*>/)?.[0] || '';
  const data = imgTag.match(/src="(data:image\/[^"]+)"/)?.[1];
  if (data) saveDataImage(data, `part-${id.slice(1)}`);
}

// Rewrite every embedded image reference
content = content.replace(
  /(<img\b[^>]*?\bsrc=")(data:image\/[^"]+)("[^>]*>)/g,
  (full, pre, dataUri, post) => {
    let name = filenameForDataUri(dataUri);
    if (!name) name = saveDataImage(dataUri, `image-${++extraImageIndex}`);
    return `${pre}${assetUrl}/${name}${post}`;
  },
);

/* ------------------------------------------------------------------ */
/* 3. Split cover / six parts / end notes                              */
/* ------------------------------------------------------------------ */
const partStarts = [...content.matchAll(/<section class="part" id="p\d">/g)].map((m) => ({
  id: m[0].match(/id="(p\d)"/)[1],
  index: m.index,
}));
if (partStarts.length === 0) throw new Error('Expected at least one part, found none');

let coverHtml;
let endHtml;
const partHtml = new Map();

if (structure === 'v2') {
  // Every chapter is closed by a </section>, so parts are delimited by their
  // own opening tag only; the last part runs to the end of <main>.
  coverHtml = content.slice(0, partStarts[0].index).trim();
  partStarts.forEach((part, i) => {
    const end = i + 1 < partStarts.length ? partStarts[i + 1].index : content.length;
    partHtml.set(part.id, content.slice(part.index, end).trim());
  });

  // The editorial note sits in a <footer> after <main>; it is the book's
  // closing block and is kept verbatim.
  const footerInner = html.match(/<footer class="foot">([\s\S]*?)<\/footer>/)?.[1]?.trim() ?? '';
  if (!footerInner) throw new Error('Could not find the closing footer note');
  endHtml = `<section class="endnote" id="end">\n${footerInner}\n</section>`;
} else {
  // The closing block differs between editions: some books end with a
  // reflection article, others with a closing <div class="end">, and some add a
  // final section that is not one of the numbered parts.
  const tailCandidates = [
    content.indexOf('<article class="reflect">'),
    content.indexOf('<div class="end">'),
    content.indexOf('<section class="part" id="conclusion">'),
    content.indexOf('<article class="open" id="end">'),
  ].filter((index) => index > partStarts[partStarts.length - 1].index);
  if (tailCandidates.length === 0) throw new Error('Could not find the closing block');
  const tailIndex = Math.min(...tailCandidates);

  coverHtml = content.slice(0, partStarts[0].index).trim();
  partStarts.forEach((part, i) => {
    const end = i + 1 < partStarts.length ? partStarts[i + 1].index : tailIndex;
    partHtml.set(part.id, content.slice(part.index, end).trim());
  });
  endHtml = content.slice(tailIndex).trim();
}

fs.writeFileSync(path.join(contentDir, 'cover.html'), coverHtml + '\n');
for (const [id, markup] of partHtml) {
  fs.writeFileSync(path.join(partsDir, `${id}.html`), markup + '\n');
}
fs.writeFileSync(path.join(contentDir, 'end.html'), endHtml + '\n');

/* ------------------------------------------------------------------ */
/* 4. Build the manifest                                               */
/* ------------------------------------------------------------------ */
const docTitle = textOf(
  html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '',
).replace(/\s+—\s+The Thinking Lab$/, '');
const metaDescription =
  (structure === 'v5' ? book.description : '') ||
  decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '') ||
  book.description ||
  '';
const coverSub = textOf(
  structure === 'v2'
    ? coverHtml.match(/<p class="cv-sub">([\s\S]*?)<\/p>/)?.[1] || ''
    : coverHtml.match(/<p class="sub">([\s\S]*?)<\/p>/)?.[1] || '',
);
const coverAlt =
  decode(coverImgRaw.match(/alt="([^"]*)"/)?.[1] || '') || book.coverAlt || 'Book cover';

function partFromPaper(id, chunk) {
  const opener = chunk.match(/<section class="part" id="p\d">([\s\S]*?)<\/section>/)?.[1] || '';
  const number = textOf(opener.match(/<div class="part-kicker">([\s\S]*?)<\/div>/)?.[1] || '');
  const title = textOf(opener.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] || '');
  const subtitle = textOf(opener.match(/<p class="psub">([\s\S]*?)<\/p>/)?.[1] || '');
  const tagline = textOf(opener.match(/<p class="ptag">([\s\S]*?)<\/p>/)?.[1] || '');
  const imgTag = opener.match(/<img\b[^>]*>/)?.[0] || '';
  const image = decode(imgTag.match(/src="([^"]*)"/)?.[1] || '');
  const imagePosition = imgTag.match(/object-position:([^";]+)/)?.[1]?.trim() || '50% 50%';

  const chapters = [];
  for (const chapter of chunk.matchAll(
    /<article class="ch" id="([^"]+)">([\s\S]*?)<\/article>/g,
  )) {
    const [chapterId, body] = [chapter[1], chapter[2]];
    const chapterTitle = textOf(body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] || '');
    const sections = [];
    for (const section of body.matchAll(
      /<h3 class="h3"><span class="no">([\s\S]*?)<\/span>([\s\S]*?)<\/h3>/g,
    )) {
      sections.push({ no: textOf(section[1]), title: textOf(section[2]) });
    }
    chapters.push({ id: chapterId, title: chapterTitle, sections });
  }

  return {
    id,
    number,
    title,
    subtitle,
    tagline,
    image,
    imagePosition,
    wordCount: wordsIn(chunk),
    chapters,
  };
}

function partFromV2(id, chunk) {
  const number = textOf(chunk.match(/<div class="part-kicker">([\s\S]*?)<\/div>/)?.[1] || '');
  const title = textOf(chunk.match(/<h1 class="part-title">([\s\S]*?)<\/h1>/)?.[1] || '');
  const subtitle = textOf(chunk.match(/<p class="part-sub">([\s\S]*?)<\/p>/)?.[1] || '');
  const tagline = textOf(chunk.match(/<p class="part-tag">([\s\S]*?)<\/p>/)?.[1] || '');

  const chapters = [];
  for (const chapter of chunk.matchAll(
    /<section class="chap" id="([^"]+)">([\s\S]*?)<\/section>/g,
  )) {
    const [chapterId, body] = [chapter[1], chapter[2]];
    // Each part opens with an unnumbered introduction chapter (…c0). The book's
    // own index lists it with a dash, so it is not counted as a chapter.
    if (/c0$/.test(chapterId)) continue;
    const chapterTitle = textOf(body.match(/<h2 class="ch-title">([\s\S]*?)<\/h2>/)?.[1] || '');
    const sections = [];
    for (const section of body.matchAll(
      /<h3 class="sec-title"><span class="sec-num">([\s\S]*?)<\/span>([\s\S]*?)<\/h3>/g,
    )) {
      sections.push({ no: textOf(section[1]), title: textOf(section[2]) });
    }
    chapters.push({ id: chapterId, title: chapterTitle, sections });
  }

  return {
    id,
    number,
    title,
    subtitle,
    tagline,
    // The reading-system edition has no per-part photography; the sidebar
    // drops the thumbnail when this is empty.
    image: '',
    imagePosition: '50% 50%',
    wordCount: wordsIn(chunk),
    chapters,
  };
}

const parts = partStarts.map(({ id }) => {
  const chunk = partHtml.get(id);
  return structure === 'v2' ? partFromV2(id, chunk) : partFromPaper(id, chunk);
});

const allContent = content;
const wordCount = wordsIn(allContent);
const chapterCount = parts.reduce((n, p) => n + p.chapters.length, 0);
const sectionCount =
  structure === 'v2'
    ? (content.match(/<h3 class="sec-title"/g) || []).length
    : structure === 'v5'
      ? (content.match(/<h3 class="h3"/g) || []).length
      : parts.reduce((n, p) => n + p.chapters.reduce((m, c) => m + c.sections.length, 0), 0);

const meta = {
  slug,
  title: docTitle || slug,
  subtitle: coverSub || '',
  description: metaDescription,
  series: 'The Thinking Lab Library',
  volume: book.volume,
  coverImage: coverFilename ? `${assetUrl}/${coverFilename}` : '',
  coverAlt,
  wordCount,
  chapterCount,
  sectionCount,
  readingMinutes: Math.max(1, Math.round(wordCount / 225)),
  openingCount: (allContent.match(/<article class="open">/g) || []).length,
  closingCount: (allContent.match(/<article class="close">/g) || []).length,
  parts,
};

fs.writeFileSync(path.join(contentDir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');

/* ------------------------------------------------------------------ */
/* 5. Scope and copy the reader stylesheet (reference book only)       */
/* ------------------------------------------------------------------ */
if (regenerateCss && structure === 'v2') {
  throw new Error(
    `${book.file} is a v2 edition; its stylesheet is hand-written in src/reader/naval.css. ` +
      'Run --css against the paper-edition reference book instead.',
  );
}

if (regenerateCss && (structure === 'v3' || structure === 'v5')) {
  throw new Error(
    `${book.file} is a compiled edition rewritten into the paper vocabulary; ` +
      'it shares book.css and has no stylesheet of its own.',
  );
}

if (regenerateCss) {
  const styleBlock = html.match(/<style>([\s\S]*?)<\/style>/)?.[1] || '';

  // The original stylesheet targets body/html/:root. Rewrite those to the reader
  // wrapper, then prefix every remaining selector so the reader cannot leak styles
  // into the platform chrome.
  let css = styleBlock
    .replace(/(^|\n)\s*:root\{/g, '$1.reader-scope{')
    .replace(/(^|\n)\s*html\{/g, '$1.reader-scope{')
    .replace(/(^|\n)\s*body\.night\{/g, '$1.reader-scope.night{')
    .replace(/body\.night/g, '.reader-scope.night')
    .replace(/body\.drawer/g, '.reader-scope.drawer')
    .replace(/body:not\(\.night\)/g, '.reader-scope:not(.night)')
    .replace(/(^|\n)\s*body\{/g, '$1.reader-scope{');

  css = css
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed.includes('{') || trimmed.startsWith('@')) return line;
      const braceIndex = trimmed.indexOf('{');
      const selectorLine = trimmed.slice(0, braceIndex);
      const rest = trimmed.slice(braceIndex);
      const selectors = selectorLine.split(',').map((selector) => {
        const sel = selector.trim();
        if (sel.startsWith('.reader-scope')) return sel;
        if (sel === '*') return '.reader-scope *';
        return `.reader-scope ${sel}`;
      });
      const leading = line.slice(0, line.indexOf(trimmed));
      return leading + selectors.join(',') + rest;
    })
    .join('\n');

  const readerCssDir = path.join(root, 'src', 'reader');
  fs.mkdirSync(readerCssDir, { recursive: true });
  fs.writeFileSync(
    path.join(readerCssDir, 'book.css'),
    `/* Generated by scripts/extract-book.mjs from ${book.file}.\n   Original paper-edition styles, scoped to .reader-scope.\n   Shared by every book; regenerate only with --css. */\n\n${css}\n`,
  );
  console.log('Reader stylesheet regenerated from', book.file);
} else {
  console.log('Reader stylesheet kept as-is (shared across books; pass --css to regenerate).');
}

/* ------------------------------------------------------------------ */
/* 6. Report                                                           */
/* ------------------------------------------------------------------ */
console.log('Book extracted:', meta.title);
console.log(
  `Parts: ${parts.length} | Chapters: ${chapterCount} | Sections: ${sectionCount} | Words: ${wordCount} | Minutes: ${meta.readingMinutes}`,
);
console.log(
  `Images: ${savedImages.size} unique file(s); ` +
    `${(content.match(/<img\b/g) || []).length} image reference(s) rewritten`,
);
for (const [hash, name] of savedImages) {
  const size = fs.statSync(path.join(assetsDir, name)).size;
  console.log(`  ${name.padEnd(14)} ${String(Math.round(size / 1024)).padStart(4)} KB  ${hash.slice(0, 8)}`);
}
console.log('Outputs:', path.relative(root, contentDir), '|', path.relative(root, assetsDir));
