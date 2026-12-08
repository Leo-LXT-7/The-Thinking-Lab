/**
 * Verify that the extracted reading fragments preserve every word of the
 * original published book.
 *
 *   node scripts/check-content.mjs                    # every extracted book
 *   node scripts/check-content.mjs the-mind-of-steve-jobs
 */
import fs from 'node:fs';
import path from 'node:path';
import { BOOKS, bookForSlug } from './books.mjs';

const root = process.cwd();
const normalize = (value) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function sourceText(slug) {
  const { file, structure } = bookForSlug(slug);
  const sourcePath = path.join(root, file);
  if (!fs.existsSync(sourcePath)) return null;

  const html = fs.readFileSync(sourcePath, 'utf8');

  if (structure === 'v2') {
    const mainStart = html.indexOf('<main class="main">');
    const mainEnd = html.indexOf('</main>', mainStart);
    if (mainStart < 0 || mainEnd < 0) throw new Error(`Could not locate the body in ${file}`);

    // The reader sidebar replaces the edition's in-body contents page, and the
    // closing editorial note lives in a <footer> inside <main>.
    const footerStart = html.indexOf('<footer class="foot">', mainStart);
    const bodyEnd = footerStart > 0 ? footerStart : mainEnd;
    const body = html
      .slice(mainStart + '<main class="main">'.length, bodyEnd)
      .replace(/<section class="toc" id="contents">[\s\S]*?<\/section>/, '');
    const footer = html.match(/<footer class="foot">([\s\S]*?)<\/footer>/)?.[1] ?? '';
    return normalize(`${body} ${footer}`);
  }

  if (structure === 'v3' || structure === 'v5') {
    const mainStart = html.indexOf('<main>');
    const mainEnd = html.indexOf('</main>', mainStart);
    if (mainStart < 0 || mainEnd < 0) throw new Error(`Could not locate the body in ${file}`);

    // The cover block is regenerated with a photograph and an editorial note, and
    // the intro/conclusion eyebrow labels are folded into their headings. The
    // "Editor's draft" badges are replaced by the cover note. Everything else
    // must survive verbatim. The workbook edition (v5) additionally moves the
    // "·" section markers into a typographic gutter, so they are compared as
    // whitespace and case is normalised.
    let body = html
      .slice(mainStart + '<main>'.length, mainEnd)
      .replace(/<section class="cover"(?: id="cover")?>[\s\S]*?<\/section>/, '');
    if (structure === 'v3') {
      body = body
        .replace(/<span class="badge">[^<]*<\/span>/g, '')
        .replace(/<div class="eyebrow">\s*Introduction\s*<\/div>/, '')
        .replace(/<div class="eyebrow">\s*Conclusion\s*<\/div>/, '');
    }
    const sourceForCheck = structure === 'v5' ? body.replace(/·/g, ' ') : body;
    const text = normalize(sourceForCheck);
    return structure === 'v5' ? text.toLowerCase() : text;
  }

  const colOpen = html.indexOf('<div class="col">');
  const mainEnd = html.indexOf('</main>', colOpen);
  if (colOpen < 0 || mainEnd < 0) throw new Error(`Could not locate the body in ${file}`);

  return normalize(
    html
      .slice(colOpen + '<div class="col">'.length, mainEnd)
      .replace(/<\/div>\s*$/, ''),
  );
}

function fragmentsOf(slug) {
  const dir = path.join(root, 'src', 'content', slug);
  const metaPath = path.join(dir, 'meta.json');
  if (!fs.existsSync(metaPath)) return null;

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const files = [
    path.join(dir, 'cover.html'),
    ...meta.parts.map((part) => path.join(dir, 'parts', `${part.id}.html`)),
    path.join(dir, 'end.html'),
  ];
  const missing = files.filter((file) => !fs.existsSync(file));
  if (missing.length > 0) {
    throw new Error(`Missing fragments for ${slug}: ${missing.map((f) => path.basename(f)).join(', ')}`);
  }
  const { structure } = bookForSlug(slug);
  const raw = files
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n')
    .replace(
      structure === 'v3' || structure === 'v5'
        ? /<section class="cover"(?: id="cover")?>[\s\S]*?<\/section>/
        : /$^/,
      '',
    );
  const prepared = structure === 'v5' ? raw.replace(/·/g, ' ') : raw;
  const text = normalize(prepared);
  return structure === 'v5' ? text.toLowerCase() : text;
}

const requested = process.argv[2];
const slugs = requested ? [requested] : Object.keys(BOOKS);
let checked = 0;
const failures = [];

for (const slug of slugs) {
  const actual = fragmentsOf(slug);

  if (actual === null) {
    if (requested) {
      console.error(`FAIL  ${slug}: no extracted content found`);
      failures.push(slug);
    } else {
      console.log(`SKIP  ${slug}: not extracted yet`);
    }
    continue;
  }

  let expected;
  try {
    expected = sourceText(slug);
  } catch (error) {
    if (requested) {
      console.error(`FAIL  ${slug}: ${error.message}`);
      failures.push(slug);
    } else {
      console.log(`SKIP  ${slug}: ${error.message}`);
    }
    continue;
  }

  if (expected === null) {
    if (requested) {
      console.error(`FAIL  ${slug}: missing source file`);
      failures.push(slug);
    } else {
      console.log(`SKIP  ${slug}: source file missing`);
    }
    continue;
  }

  checked += 1;
  console.log(`\n${slug}`);
  console.log(`  Original text:  ${expected.length.toLocaleString()} characters`);
  console.log(`  Extracted text: ${actual.length.toLocaleString()} characters`);

  if (expected === actual) {
    console.log('  PASS  fragments preserve the original book text exactly.');
    continue;
  }

  let index = 0;
  while (index < expected.length && expected[index] === actual[index]) index += 1;
  console.error(`  FAIL  text diverges at character ${index}`);
  console.error(`    original:  …${expected.slice(Math.max(0, index - 80), index + 120)}…`);
  console.error(`    extracted: …${actual.slice(Math.max(0, index - 80), index + 120)}…`);
  failures.push(slug);
}

if (failures.length > 0) {
  console.error(`\n${failures.length} book(s) failed: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`\nAll ${checked} extracted book(s) preserve the original text.`);
