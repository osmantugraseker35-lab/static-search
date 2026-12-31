#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import * as paths from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { extract } from './build/html.ts';
import { buildIndex, type Source } from './build/index.ts';

const USAGE = `Kullanım: arabul <site klasörü> [seçenekler]

  Klasördeki HTML sayfalarını dizinler, sonucu <site klasörü>/arabul içine yazar.

  --klasor <ad>       dizinin yazılacağı klasör, sitenin içinde (varsayılan: arabul)
  --icerik <seçici>   aranacak kısım: etiket, #kimlik ya da .sınıf (varsayılan: main, yoksa article, yoksa body)
  --desen <glob>      siteye göre HTML yolu, birden çok kez verilebilir
  --haric <yol>       dizine girmeyecek dosya ya da klasör, birden çok kez verilebilir`;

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
    options: { desen: { type: 'string', multiple: true, default: [] }, klasor: { type: 'string', default: 'arabul' }, icerik: { type: 'string' }, haric: { type: 'string', multiple: true, default: [] }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) return console.log(USAGE);
  if (positionals.length !== 1) throw new Usage();
  const site = resolve(positionals[0]!);
  if (!existsSync(site) || !statSync(site).isDirectory()) throw new Usage(`klasör yok: ${site}`);
  const output = resolve(site, values.klasor);
  if (!output.startsWith(site + sep)) throw new Usage('--klasor sitenin içinde olmalı');

  if (values.desen.length && !paths.matchesGlob) throw new Usage('--desen için Node 22.5 veya sonrası gerekir');
  const begin = performance.now();
  const skip = new Set([output, ...values.haric.map((path) => resolve(site, path))]);
  const sources: Source[] = [];
  for (const path of htmlFiles(site, skip)) {
    if (values.desen.length && !values.desen.some((pattern) => paths.matchesGlob(relative(site, path), pattern))) continue;
    const page = extract(readFileSync(path, 'utf8'), values.icerik);
    if (!page) continue;
    const url = relative(site, path).split(sep).map(encodeURIComponent).join('/').replace(/(^|\/)index\.html?$/i, '$1');
    sources.push({ ...page, url });
  }
  if (sources.length === 0) throw new Error('dizinlenecek sayfa bulunamadı');

  const { files, pages, words, roots } = buildIndex(sources);
  // Yalnızca bu programın eski çıktısı silinir.
  if (existsSync(output)) {
    for (const name of readdirSync(output)) if (/^([ks]-[0-9a-f]{10}|dizin)\.gz$/.test(name)) await rm(join(output, name));
  }
  mkdirSync(output, { recursive: true });
  for (const [name, data] of files) writeFileSync(join(output, name), data);
  copyFileSync(fileURLToPath(new URL('./arabul.js', import.meta.url)), join(output, 'arabul.js'));

  const size = [...files.values()].reduce((sum, { length }) => sum + length, 0);
  console.log(`${pages} sayfa, ${words} sözcük, ${roots} kök. ${Math.ceil(size / 1024)} KB, ${Math.round(performance.now() - begin)} ms.`);
}

try {
  await main();
} catch (error) {
  const wrong = error instanceof Usage || (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS');
  console.error([(error as Error).message, wrong ? USAGE : ''].filter(Boolean).join('\n\n'));
  process.exitCode = wrong ? 2 : 1;
}
