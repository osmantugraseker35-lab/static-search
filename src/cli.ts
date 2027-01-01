#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import * as paths from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { extract } from './build/html.ts';
import { buildIndex, type Source } from './build/index.ts';

const tr = {
  usage: `Kullanım: arabul <site klasörü> [seçenekler]

  Klasördeki HTML sayfalarını dizinler, sonucu <site klasörü>/arabul içine yazar.

  --klasor <ad>       dizinin yazılacağı klasör, sitenin içinde (varsayılan: arabul)
  --icerik <seçici>   aranacak kısım: etiket, #kimlik ya da .sınıf (varsayılan: main, yoksa article, yoksa body)
  --desen <glob>      siteye göre HTML yolu, birden çok kez verilebilir
  --haric <yol>       dizine girmeyecek dosya ya da klasör, birden çok kez verilebilir
  --lang <tr|en>      yazıların dili (varsayılan: en)`,
  noFolder: (path: string) => `klasör yok: ${path}`,
  outside: '--klasor sitenin içinde olmalı',
  oldNode: '--desen için Node 22.5 veya sonrası gerekir',
  noPages: 'dizinlenecek sayfa bulunamadı',
  done: (pages: number, words: number, roots: number) => `${pages} sayfa, ${words} sözcük, ${roots} kök.`,
};

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

const en: typeof tr = {
  usage: `Usage: arabul <site folder> [options]

  Indexes the HTML pages in the folder and writes the result to <site folder>/arabul.

  --out <name>          folder for the index, inside the site (default: arabul)
  --content <selector>  part to search: tag, #id or .class (default: main, else article, else body)
  --pattern <glob>      HTML path relative to the site, may be repeated
  --exclude <path>      file or folder to leave out, may be repeated
  --lang <tr|en>        language of the output (default: en)`,
  noFolder: (path) => `no such folder: ${path}`,
  outside: '--out must be inside the site',
  oldNode: '--pattern needs Node 22.5 or later',
  noPages: 'no page to index',
  done: (pages, words, roots) => `${count(pages, 'page')}, ${count(words, 'word')}, ${count(roots, 'root')}.`,
};

const asked = parseArgs({ strict: false, options: { lang: { type: 'string' } } }).values.lang;
const t = asked === 'tr' ? tr : en;

class Usage extends Error {}

function* htmlFiles(folder: string, skip: Set<string>): Generator<string> {
  for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const path = join(folder, entry.name);
    if (skip.has(path)) continue;
    if (entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.')) yield* htmlFiles(path, skip);
    else if (entry.isFile() && /\.html?$/i.test(entry.name) && entry.name !== '404.html') yield path;
  }
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      klasor: { type: 'string' },
      content: { type: 'string' },
      icerik: { type: 'string' },
      pattern: { type: 'string', multiple: true, default: [] },
      desen: { type: 'string', multiple: true, default: [] },
      exclude: { type: 'string', multiple: true, default: [] },
      haric: { type: 'string', multiple: true, default: [] },
      lang: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.lang !== undefined && values.lang !== 'tr' && values.lang !== 'en') throw new Usage(`${values.lang}: tr, en`);
  if (values.help) return console.log(t.usage);
  if (positionals.length !== 1) throw new Usage();
  const site = resolve(positionals[0]!);
  if (!existsSync(site) || !statSync(site).isDirectory()) throw new Usage(t.noFolder(site));
  const output = resolve(site, values.out ?? values.klasor ?? 'arabul');
  if (!output.startsWith(site + sep)) throw new Usage(t.outside);

  const patterns = [...values.pattern, ...values.desen];
  const content = values.content ?? values.icerik;
  if (patterns.length && !paths.matchesGlob) throw new Usage(t.oldNode);
  const begin = performance.now();
  const skip = new Set([output, ...[...values.exclude, ...values.haric].map((path) => resolve(site, path))]);
  const sources: Source[] = [];
  for (const path of htmlFiles(site, skip)) {
    if (patterns.length && !patterns.some((pattern) => paths.matchesGlob(relative(site, path), pattern))) continue;
    const page = extract(readFileSync(path, 'utf8'), content);
    if (!page) continue;
    const url = relative(site, path).split(sep).map(encodeURIComponent).join('/').replace(/(^|\/)index\.html?$/i, '$1');
    sources.push({ ...page, url });
  }
  if (sources.length === 0) throw new Error(t.noPages);

  const { files, pages, words, roots } = buildIndex(sources);
  // Yalnızca bu programın eski çıktısı silinir.
  if (existsSync(output)) {
    for (const name of readdirSync(output)) if (/^([ks]-[0-9a-f]{10}|dizin)\.gz$/.test(name)) await rm(join(output, name));
  }
  mkdirSync(output, { recursive: true });
  for (const [name, data] of files) writeFileSync(join(output, name), data);
  copyFileSync(fileURLToPath(new URL('./arabul.js', import.meta.url)), join(output, 'arabul.js'));

  const size = [...files.values()].reduce((sum, { length }) => sum + length, 0);
  console.log(`${t.done(pages, words, roots)} ${Math.ceil(size / 1024)} KB, ${Math.round(performance.now() - begin)} ms.`);
}

try {
  await main();
} catch (error) {
  const wrong = error instanceof Usage || (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS');
  console.error([(error as Error).message, wrong ? t.usage : ''].filter(Boolean).join('\n\n'));
  process.exitCode = wrong ? 2 : 1;
}
