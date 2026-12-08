/**
 * Export a book from the platform content layer into a single Markdown file.
 *
 *   node scripts/build-book-markdown.mjs the-mind-of-steve-jobs
 *   node scripts/build-book-markdown.mjs the-mind-of-steve-jobs --out markdown
 *
 * Input : src/content/<slug>/{meta.json, cover.html, parts/p*.html, end.html}
 * Output: <out>/<slug>.md  plus <out>/assets/<slug>/{cover,part-N}.jpg
 *
 * Handles all three content structures in the library (paper, v2/v3, v5):
 * section.part + article.ch (Jobs, Ronaldo) and section.part + section.chap /
 * section.coda with aside.take callouts (Naval).
 *
 * Heading conventions:
 *   #   book title
 *   ##  part            (Part I — …, Introduction — …, Conclusion — …)
 *   ### chapter         (Chapter 01 — …)
 *   #### section        (1 · The Core Idea / 1.1 · The Confusion …)
 *   ##### running head  (THE PSYCHOLOGY BEHIND THE PERFORMANCE)
 */
import fs from 'node:fs';
import path from 'node:path';

const slug = process.argv[2];
if (!slug) {
  console.error('usage: node scripts/build-book-markdown.mjs <slug> [--out dir]');
  process.exit(1);
}
const outFlag = process.argv.indexOf('--out');
const outDir = outFlag > -1 ? process.argv[outFlag + 1] : 'markdown';

const root = process.cwd();
const contentDir = path.join(root, 'src', 'content', slug);
if (!fs.existsSync(contentDir)) throw new Error(`content not found: ${contentDir}`);

const meta = JSON.parse(fs.readFileSync(path.join(contentDir, 'meta.json'), 'utf8'));

/* ------------------------------------------------------------------ parsing */

const VOID = new Set(['img', 'br', 'hr', 'meta', 'link']);

function parseAttrs(raw) {
  const attrs = {};
  const re = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(raw))) attrs[m[1].toLowerCase()] = m[2];
  return attrs;
}

function parse(html) {
  const top = { tag: 'root', attrs: {}, children: [] };
  const stack = [top];
  const re = /<!--[\s\S]*?-->|<!\w[^>]*>|<\/?([a-zA-Z0-9]+)((?:\s[^>]*?)?)(\/?)>/g;
  let last = 0;
  let m;
  while ((m = re.exec(html))) {
    const text = html.slice(last, m.index);
    if (text.trim()) stack[stack.length - 1].children.push({ text });
    last = re.lastIndex;
    if (m[0].startsWith('<!--') || m[0].startsWith('<!')) continue;
    const name = m[1].toLowerCase();
    if (m[0].startsWith('</')) {
      while (stack.length > 1) {
        if (stack.pop().tag === name) break;
      }
    } else {
      const node = { tag: name, attrs: parseAttrs(m[2] || ''), children: [] };
      stack[stack.length - 1].children.push(node);
      if (!(m[3] === '/' || VOID.has(name))) stack.push(node);
    }
  }
  const tail = html.slice(last);
  if (tail.trim()) stack[stack.length - 1].children.push({ text: tail });
  return top.children;
}

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—',
  ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
};

function decode(s) {
  return s
    .replace(/&([a-z]+);/gi, (all, name) => (ENTITIES[name.toLowerCase()] ?? all))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function inline(nodes) {
  let out = '';
  for (const n of nodes) {
    if (n.text !== undefined) { out += n.text; continue; }
    const inner = inline(n.children || []);
    switch (n.tag) {
      case 'br': out += ' '; break;
      case 'em':
      case 'i': out += inner.trim() ? `*${inner.trim()}*` : ''; break;
      case 'strong':
      case 'b': out += inner.trim() ? `**${inner.trim()}**` : ''; break;
      default: out += inner;
    }
  }
  return decode(out).replace(/\s+/g, ' ').trim();
}

const classOf = (n) => (n.attrs?.class || '').split(/\s+/).filter(Boolean);
const has = (n, c) => classOf(n).includes(c);
const tagOf = (n, t) => n.tag === t;
const isEl = (n) => n && n.tag;

function find(nodes, pred) {
  for (const n of nodes) {
    if (!isEl(n)) continue;
    if (pred(n)) return n;
    const hit = find(n.children || [], pred);
    if (hit) return hit;
  }
  return null;
}

function findAll(nodes, pred, acc = []) {
  for (const n of nodes) {
    if (!isEl(n)) continue;
    if (pred(n)) acc.push(n);
    findAll(n.children || [], pred, acc);
  }
  return acc;
}

/* ---------------------------------------------------------------- rendering */

const lines = [];
const push = (...ls) => { for (const l of ls) lines.push(l); };
const gap = () => { if (lines.length && lines[lines.length - 1] !== '') lines.push(''); };
const para = (text) => { if (!text) return; gap(); push(text); };

function image(node) {
  const src = (node.attrs.src || '').replace(/^\/book-assets\//, 'assets/');
  if (!src || src.startsWith('http')) return '';
  return `![${node.attrs.alt || ''}](${src})`;
}

function listItems(node) {
  const ordered = node.tag === 'ol';
  let i = 0;
  gap();
  for (const li of node.children) {
    if (!tagOf(li, 'li')) continue;
    i += 1;
    const it = find(li.children, (n) => has(n, 'it'));
    const ib = find(li.children, (n) => has(n, 'ib'));
    let text;
    if (it && ib) {
      const head = inline(it.children);
      const body = inline(ib.children);
      const bare = head.replace(/\*+$/, '');
      text = /[:：]$/.test(bare) ? `${head} ${body}` : `${head} — ${body}`;
    } else text = inline(li.children);
    if (!text) continue;
    push(`${ordered ? `${i}.` : '-'} ${text}`);
  }
}

function paragraph(node) {
  const text = inline(node.children);
  if (!text) return;
  const cls = classOf(node);
  if (cls.includes('lbl')) { gap(); push(`**${text}**`); return; }
  if (cls.includes('ednote')) { gap(); push(`*${text}*`); return; }
  if (cls.includes('part-tag') || cls.includes('ptag')) { gap(); push(`> ${text}`); return; }
  if (cls.includes('part-sub') || cls.includes('psub')) { gap(); push(`*${text}*`); return; }
  if (cls.includes('part-cn')) { gap(); push(`*${text}*`); return; }
  para(text);
}

function heading(node, level) {
  const num = find([node], (n) => has(n, 'no') || has(n, 'sec-num'));
  const numText = (num ? inline(num.children) : '').replace(/[.。]$/, '');
  const rest = inline((node.children || []).filter((c) => c !== num));
  const title = rest || numText;
  if (!title) return;
  gap();
  if (numText && numText !== title) {
    push(`${'#'.repeat(level)} ${numText} · ${title}`);
  } else {
    push(`${'#'.repeat(level)} ${title}`);
  }
}

function renderCover(section) {
  const figure = find(section.children, (n) => tagOf(n, 'figure'));
  const img = figure ? find([figure], (n) => tagOf(n, 'img')) : find(section.children, (n) => tagOf(n, 'img'));
  const caption = figure ? find([figure], (n) => tagOf(n, 'figcaption')) : null;
  const eye = find(section.children, (n) => has(n, 'cv-eye') || has(n, 'eyebrow'));
  const paras = findAll(section.children, (n) => tagOf(n, 'p')).filter((p) => {
    const cls = classOf(p);
    return !cls.includes('sub') && !cls.includes('cv-sub');
  });

  gap();
  push(`# ${meta.title}`);
  if (meta.subtitle) push('', `*${meta.subtitle}*`);
  if (eye) {
    const t = inline(eye.children);
    if (t) push('', `*${t}*`);
  }
  if (img) {
    const md = image(img);
    if (md) push('', md);
  }
  if (caption) {
    const c = inline(caption.children);
    if (c) push('', `*${c}*`);
  }
  let prose = 0;
  for (const p of paras) {
    const before = lines.length;
    paragraph(p);
    if (lines.length > before) prose += 1;
  }
  if (!prose && meta.description) push('', meta.description);
  gap();
  push('---');
}

function renderFrontMatter(section) {
  const eye = find(section.children, (n) => has(n, 'fm-eye'));
  if (eye) {
    const t = inline(eye.children);
    gap();
    if (t) push(`## ${t}`);
  }
  const walkFm = (nodes) => {
    for (const n of nodes) {
      if (!isEl(n)) continue;
      const cls = classOf(n);
      if (tagOf(n, 'h4')) {
        const t = inline(n.children);
        if (t) { gap(); push(`**${t}**`); }
        continue;
      }
      if (tagOf(n, 'p')) { paragraph(n); continue; }
      if (cls.includes('fm-cards') || cls.includes('fm-card') || tagOf(n, 'div')) {
        walkFm(n.children || []);
        continue;
      }
      if (tagOf(n, 'ul') || tagOf(n, 'ol')) { listItems(n); continue; }
      if (n.children?.length) walkFm(n.children);
    }
  };
  walkFm(section.children.filter((c) => c !== eye));
}

function renderPart(section) {
  const kicker = find(section.children, (n) => has(n, 'part-kicker'));
  const title = find(section.children, (n) => tagOf(n, 'h1') || tagOf(n, 'h2'));
  const sub = find(section.children, (n) => tagOf(n, 'p') && (has(n, 'part-sub') || has(n, 'psub')));
  const tagline = find(section.children, (n) => tagOf(n, 'p') && (has(n, 'part-tag') || has(n, 'ptag')));
  const cn = find(section.children, (n) => tagOf(n, 'p') && has(n, 'part-cn'));
  const imgs = findAll(section.children, (n) => tagOf(n, 'img'));

  const label = kicker ? inline(kicker.children) : '';
  const t = title ? inline(title.children) : '';
  gap();
  push(label && t ? `## ${label} — ${t}` : `## ${t || label}`);
  if (sub) {
    const s = inline(sub.children);
    if (s) push('', `*${s}*`);
  }
  if (tagline) {
    const s = inline(tagline.children);
    if (s) push('', `> ${s}`);
  }
  if (cn) {
    const s = inline(cn.children);
    if (s) push('', `*${s}*`);
  }
  for (const img of imgs) {
    const md = image(img);
    if (md) push('', md);
  }

  const skip = new Set([kicker, title, sub, tagline, cn, ...imgs].filter(Boolean));
  for (const child of section.children) {
    if (!isEl(child) || skip.has(child)) continue;
    const cls = classOf(child);
    if (cls.includes('pring') || cls.includes('part-rule') || cls.includes('part-head') || cls.includes('part-index')) continue;
    if (tagOf(child, 'ul') && (cls.includes('chlist') || cls.includes('part-index'))) continue;
    renderNode(child);
  }
}

function renderChapter(section) {
  const kicker = find(section.children, (n) => has(n, 'ch-kicker'));
  const title = find(section.children, (n) => (tagOf(n, 'h2') || tagOf(n, 'h3')) );
  const kickerText = kicker ? inline(kicker.children) : '';
  const titleText = title ? inline(title.children) : '';
  const m = kickerText.match(/Chapter\s+(\d+)/i);

  gap();
  if (m) {
    counter.chapter += 1;
    push(`### Chapter ${m[1].padStart(2, '0')} — ${titleText}`);
  } else if (kickerText) {
    push(`### ${kickerText} — ${titleText}`);
  } else {
    counter.chapter += 1;
    push(`### Chapter ${String(counter.chapter).padStart(2, '0')} — ${titleText}`);
  }

  const skip = new Set([kicker, title].filter(Boolean));
  for (const child of section.children) {
    if (!isEl(child) || skip.has(child)) continue;
    const cls = classOf(child);
    if (cls.includes('ch-top') || cls.includes('crule') || cls.includes('ch-rt')) continue;
    if (cls.includes('ch-body') || cls.includes('coda-body')) {
      renderChildren(child.children);
      continue;
    }
    if (tagOf(child, 'p') && cls.includes('psub')) {
      const s = inline(child.children);
      if (s) push('', `*${s}*`);
      continue;
    }
    renderNode(child);
  }
}

function renderEssay(article) {
  const isReflect = classOf(article).includes('reflect');
  const label = find(article.children, (n) => has(n, 'k'));
  const h3 = article.children.find((n) => tagOf(n, 'h3') && !has(n, 'h3'));
  const labelText = label ? inline(label.children) : '';
  const titleText = h3 ? inline(h3.children) : '';

  if (titleText) {
    gap();
    push(`### ${titleText}`);
    if (labelText && !/^opening$/i.test(labelText) && labelText !== titleText) push(`*${labelText}*`);
  } else if (labelText) {
    gap();
    push(`${isReflect ? '#####' : '###'} ${labelText}`);
  }

  const skip = new Set([label, h3].filter(Boolean));
  renderChildren(article.children.filter((c) => !skip.has(c)));
}

function renderCallout(aside) {
  const label = find(aside.children, (n) => has(n, 'take-k'));
  const labelText = label ? inline(label.children) : 'Key Takeaways';
  gap();
  push(`**${labelText}**`);
  for (const child of aside.children) {
    if (!isEl(child) || child === label) continue;
    if (tagOf(child, 'ul') || tagOf(child, 'ol')) listItems(child);
    else if (tagOf(child, 'p')) paragraph(child);
  }
}

function renderSources(details) {
  const summary = find(details.children, (n) => tagOf(n, 'summary'));
  let headingText = 'Sources & Further Reading';
  if (summary) {
    const s = inline((summary.children || []).filter((c) => !(isEl(c) && has(c, 'pm'))));
    if (s) headingText = s;
  }
  gap();
  push(`### ${headingText}`);
  const body = find(details.children, (n) => has(n, 'src-body')) || details;
  for (const child of body.children || []) {
    if (!isEl(child)) continue;
    if (tagOf(child, 'ul') || tagOf(child, 'ol')) listItems(child);
    else if (tagOf(child, 'p')) paragraph(child);
  }
}

function renderChildren(nodes) {
  for (const n of nodes) renderNode(n);
}

function renderNode(n) {
  if (!isEl(n)) return;
  const cls = classOf(n);

  if (tagOf(n, 'section')) {
    if (cls.includes('cover')) return renderCover(n);
    if (cls.includes('part')) return renderPart(n);
    if (cls.includes('fm')) return renderFrontMatter(n);
    if (cls.includes('chap') || cls.includes('coda')) return renderChapter(n);
    return renderChildren(n.children);
  }

  if (tagOf(n, 'article')) {
    if (cls.includes('ch')) return renderChapter(n);
    return renderEssay(n);
  }

  if (tagOf(n, 'aside')) return renderCallout(n);
  if (tagOf(n, 'details')) return renderSources(n);

  if (tagOf(n, 'h1') || tagOf(n, 'h2')) {
    const text = inline(n.children);
    if (text) { gap(); push(`### ${text}`); }
    return;
  }
  if (tagOf(n, 'h3')) {
    if (cls.includes('sec-title') || cls.includes('h3')) return heading(n, 4);
    const text = inline(n.children);
    if (text) { gap(); push(`#### ${text}`); }
    return;
  }
  if (tagOf(n, 'h4')) { heading(n, 5); return; }

  if (tagOf(n, 'p')) return paragraph(n);

  if (tagOf(n, 'ul') || tagOf(n, 'ol')) {
    if (cls.includes('chlist')) return;
    return listItems(n);
  }

  if (tagOf(n, 'figure')) {
    const img = find([n], (x) => tagOf(x, 'img'));
    const cap = find([n], (x) => tagOf(x, 'figcaption'));
    if (img) { const md = image(img); if (md) push('', md); }
    if (cap) { const c = inline(cap.children); if (c) push('', `*${c}*`); }
    return;
  }

  if (tagOf(n, 'img')) {
    const md = image(n);
    if (md) push('', md);
    return;
  }

  if (tagOf(n, 'hr')) { gap(); push('---'); return; }

  if (tagOf(n, 'div')) {
    if (cls.includes('pend')) { gap(); push('---'); return; }
    if (cls.includes('end')) {
      const texts = findAll(n.children, (x) => tagOf(x, 'p')).map((p) => inline(p.children)).filter(Boolean);
      if (texts.length) {
        gap();
        push('---', '');
        for (const t of texts) push(`*${t}*`, '');
        while (lines[lines.length - 1] === '') lines.pop();
      }
      return;
    }
    if (cls.includes('sec')) {
      const t = find(n.children, (x) => tagOf(x, 'h3'));
      if (t) heading(t, 4);
      for (const child of n.children) {
        if (!isEl(child) || child === t) continue;
        renderNode(child);
      }
      return;
    }
    return renderChildren(n.children);
  }

  if (tagOf(n, 'blockquote')) {
    const text = inline(n.children);
    if (text) { gap(); push(`> ${text}`); }
    return;
  }

  if (n.children?.length) renderChildren(n.children);
}

/* ------------------------------------------------------------------- build */

const partFiles = fs
  .readdirSync(path.join(contentDir, 'parts'))
  .filter((f) => /^p\d+\.html$/.test(f))
  .sort((a, b) => Number(a.slice(1, -5)) - Number(b.slice(1, -5)));

const counter = { chapter: 0 };

const fm = [
  '---',
  `title: ${meta.title}`,
  meta.subtitle ? `subtitle: ${meta.subtitle}` : null,
  meta.series ? `series: ${meta.series}` : null,
  meta.volume ? `volume: ${meta.volume}` : null,
  Array.isArray(meta.parts) ? `parts: ${meta.parts.length}` : null,
  meta.chapterCount ? `chapters: ${meta.chapterCount}` : null,
  meta.wordCount ? `words: ${meta.wordCount}` : null,
  meta.readingMinutes ? `reading_minutes: ${meta.readingMinutes}` : null,
  `source: src/content/${slug}`,
  '---',
].filter(Boolean);
push(...fm, '');

renderChildren(parse(fs.readFileSync(path.join(contentDir, 'cover.html'), 'utf8')));
for (const f of partFiles) {
  renderChildren(parse(fs.readFileSync(path.join(contentDir, 'parts', f), 'utf8')));
}
renderChildren(parse(fs.readFileSync(path.join(contentDir, 'end.html'), 'utf8')));

const cleaned = [];
for (const line of lines) {
  if (line === '' && (cleaned.length === 0 || cleaned[cleaned.length - 1] === '')) continue;
  cleaned.push(line);
}
while (cleaned.length && cleaned[cleaned.length - 1] === '') cleaned.pop();

const targetDir = path.join(root, outDir);
fs.mkdirSync(targetDir, { recursive: true });
const mdPath = path.join(targetDir, `${slug}.md`);
fs.writeFileSync(mdPath, `${cleaned.join('\n')}\n`, 'utf8');

const assetSrc = path.join(root, 'public', 'book-assets', slug);
const assetDst = path.join(targetDir, 'assets', slug);
if (fs.existsSync(assetSrc)) {
  fs.mkdirSync(assetDst, { recursive: true });
  for (const f of fs.readdirSync(assetSrc)) {
    if (/^(cover|part-\d+)\.jpg$/i.test(f)) {
      fs.copyFileSync(path.join(assetSrc, f), path.join(assetDst, f));
    }
  }
}

const text = cleaned.join(' ');
const out = fs.readFileSync(mdPath, 'utf8');
console.log(JSON.stringify({
  slug,
  mdPath,
  chapters: counter.chapter,
  paragraphs: cleaned.filter((l) => l && !/^(#{1,5} |\*|>|- |\d+\. |!\[|---)/.test(l)).length,
  headings: {
    h1: cleaned.filter((l) => l.startsWith('# ')).length,
    h2: cleaned.filter((l) => l.startsWith('## ')).length,
    h3: cleaned.filter((l) => l.startsWith('### ')).length,
    h4: cleaned.filter((l) => l.startsWith('#### ')).length,
    h5: cleaned.filter((l) => l.startsWith('##### ')).length,
  },
  englishWords: text.match(/[A-Za-z'’]+/g)?.length ?? 0,
  bytes: fs.statSync(mdPath).size,
  leftoverHtml: (out.match(/<\/?[a-z][^>]*>/gi) || []).length,
}, null, 2));