/** Deneme sitesini Pagefind ile de dizinler ve iki motoru tarayıcıda aynı sorgularla karşılaştırır. */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { extract } from '../src/build/html.ts';
import { plain, words } from '../src/lang/letters.ts';

const PAGEFIND = 'pagefind@1.6.0';
const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const site = here('../_site');
const work = here('../_olcum');

rmSync(work, { recursive: true, force: true });
cpSync(site, work, { recursive: true, filter: (path) => path !== join(site, 'index.html') });
const made = spawnSync(`npx --yes ${PAGEFIND} --site _olcum`, { shell: true, cwd: here('..'), encoding: 'utf8' });
if (made.status !== 0) throw new Error(made.stderr || made.stdout);

const pages = readdirSync(work).filter((name) => existsSync(join(work, name, 'index.html')));
const wordsOf = new Map(pages.map((name) => {
  const { title, sections } = extract(readFileSync(join(work, name, 'index.html'), 'utf8'))!;
  return [name, new Set(words([title, ...sections.flatMap(({ heading, text }) => [heading, text])].join('\n')).map(({ text }) => text))];
}));
const list = (text = ''): string[] => text.trim().split(/\s+/).filter(Boolean);
const containing = (forms: string[]): string[] => pages.filter((name) => [...wordsOf.get(name)!].some((word) => forms.some((form) => (form.endsWith('*') ? word.startsWith(form.slice(0, -1)) : word === form))));
const questions = readFileSync(here('sorgular.txt'), 'utf8').trim().split('\n').flatMap((line) => {
  const [queries, forms] = line.split(':');
  const [wanted, ignored] = forms!.split('/').map(list);
  const relevant = containing(wanted!);
  const neutral = containing(ignored ?? []).filter((name) => !relevant.includes(name));
  if (relevant.length === 0) throw new Error(`sitede yok: ${line}`);
  return list(queries).map((query) => ({ query, typed: plain(query), relevant, neutral }));
});

const sizeOf = (folder: string, test: RegExp): number => readdirSync(join(work, folder), { recursive: true, encoding: 'utf8' })
  .filter((name) => test.test(name) && statSync(join(work, folder, name)).isFile())
  .reduce((sum, name) => sum + statSync(join(work, folder, name)).size, 0);
const sizes = { arabul: sizeOf('arabul', /\.gz$/), pagefind: sizeOf('pagefind', /\.(pf_\w+)$|entry\.json$/) };

/** Tarayıcıda çalışır. */
const PAGE = `<!doctype html><html lang="tr"><meta charset="utf-8"><title>karşılaştırma</title><pre>Ölçülüyor</pre><script type="module">
const { questions, sizes } = await (await fetch('/sorular')).json();
const alone = new URLSearchParams(location.search);
const engines = {
  async arabul() {
    await import('/arabul/arabul.js');
    const box = document.createElement('arabul-kutusu');
    box.setAttribute('sayfada', '');
    document.body.append(box);
    return async (query, limit) => {
      const { hits } = await box.searcher.search(query, limit);
      return hits.map(({ url }) => decodeURIComponent(url.split('/')[0]));
    };
  },
  async pagefind() {
    const pagefind = await import('/pagefind/pagefind.js');
    await pagefind.init();
    return async (query, limit) => {
      const { results } = await pagefind.search(query);
      const pages = await Promise.all(results.slice(0, limit).map((result) => result.data()));
      return pages.map(({ url }) => decodeURIComponent(url.split('/')[1]));
    };
  },
};
if (alone.has('motor')) {
  await (await engines[alone.get('motor')]())(alone.get('sorgu'), 8);
  parent.postMessage('bitti', '*');
} else {
  const average = (list) => list.reduce((sum, each) => sum + each, 0) / list.length;
  const report = {};
  for (const [name, start] of Object.entries(engines)) {
    const search = await start();
    report[name] = { dizin: sizes[name] };
    for (const field of ['query', 'typed']) {
      const [found, right] = [[], []];
      const missed = [];
      for (const question of questions) {
        const pages = (await search(question[field], 1000)).filter((page) => !question.neutral.includes(page));
        const good = pages.filter((page) => question.relevant.includes(page)).length;
        found.push(good / question.relevant.length);
        if (pages.length > 0) right.push(good / pages.length);
        if (good === 0) missed.push(question[field]);
      }
      report[name][field === 'query' ? 'türkçe' : 'harfsiz'] = { bulunan: average(found), doğru: average(right), hiç: missed.length, kaçan: missed.join(' ') };
    }
    const bytes = [];
    for (const { query } of questions.filter((_, i) => i % 6 === 1)) {
      await fetch('/sayac', { method: 'POST' });
      const frame = document.createElement('iframe');
      const done = new Promise((resolve) => addEventListener('message', resolve, { once: true }));
      frame.src = '/?' + new URLSearchParams({ motor: name, sorgu: query });
      document.body.append(frame);
      await done;
      bytes.push(Number(await (await fetch('/sayac')).text()));
      frame.remove();
    }
    report[name].indirilen = average(bytes);
  }
  document.querySelector('pre').textContent = JSON.stringify(report, null, 2);
  await fetch('/sonuc', { method: 'POST', body: JSON.stringify(report) });
}
</script>`;

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
let sent = 0;
const server = createServer((request, response) => {
  const { pathname } = new URL(request.url!, 'http://localhost');
  const answer = (body: string | Buffer, type: string): void => void response.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
  if (pathname === '/') return answer(PAGE, 'text/html; charset=utf-8');
  if (pathname === '/sorular') return answer(JSON.stringify({ questions, sizes }), 'application/json');
  if (pathname === '/sayac') {
    if (request.method === 'POST') sent = 0;
    return answer(String(sent), 'text/plain');
  }
  if (pathname === '/sonuc') {
    let body = '';
    request.on('data', (part) => (body += part)).on('end', () => {
      answer('', 'text/plain');
      console.log(`${questions.length} sorgu, ${pages.length} sayfa`);
      console.log(JSON.stringify(JSON.parse(body), null, 2));
      server.close();
      server.closeAllConnections();
    });
    return;
  }
  const path = join(work, decodeURIComponent(pathname));
  if (!path.startsWith(work) || !existsSync(path) || !statSync(path).isFile()) return void response.writeHead(404).end();
  // Sıradan bir sunucu gibi metin dosyaları sıkıştırılıp gönderilir.
  const type = TYPES[extname(path)];
  const body = type ? gzipSync(readFileSync(path)) : readFileSync(path);
  sent += body.length;
  response.writeHead(200, { 'content-type': type ?? 'application/octet-stream', 'cache-control': 'no-store', ...(type ? { 'content-encoding': 'gzip' } : {}) }).end(body);
});
server.listen(4793, '127.0.0.1', () => console.log('http://localhost:4793 adresini tarayıcıda aç'));
