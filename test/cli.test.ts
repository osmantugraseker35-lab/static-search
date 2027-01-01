import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { Searcher } from '../src/search/searcher.ts';

const CLI = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const run = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

function site(t: { after: (fn: () => void) => void }, files: Record<string, string>): string {
  const folder = mkdtempSync(join(tmpdir(), 'arabul-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(folder, name, '..'), { recursive: true });
    writeFileSync(join(folder, name), `<!doctype html><html lang="tr"><title>${name}</title><main>${text}</main>`);
  }
  return folder;
}

const search = async (folder: string, query: string): Promise<string[]> => {
  const { hits } = await new Searcher(async (name) => readFileSync(join(folder, name))).search(query);
  return hits.map(({ url }) => url).sort();
};

test('komut klasörü dizinler, yeniden çalışınca eski parçalar kalmaz', async (t) => {
  const folder = site(t, {
    'index.html': '<p>Ana sayfadaki kitaplar</p>',
    'yazı/bir sayfa.html': '<p>Kitabı okudum</p>',
    'yazı/index.html': '<p>Kitaplık</p>',
    'taslak/index.html': '<p>Kitap taslağı</p>',
    '404.html': '<p>Kitap yok</p>',
    'node_modules/x/index.html': '<p>Kitap</p>',
  });
  const first = run(folder, '--haric', 'taslak', '--lang', 'tr');
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /^3 sayfa, /);
  const output = join(folder, 'arabul');
  assert.ok(existsSync(join(output, 'arabul.js')));
  assert.deepEqual(await search(output, 'kitaptan '), ['', 'yaz%C4%B1/bir%20sayfa.html']);

  writeFileSync(join(output, 'benim.txt'), 'dokunma');
  writeFileSync(join(folder, 'index.html'), '<html lang="tr"><title>Yeni</title><main>Defter</main>');
  rmSync(join(folder, 'yazı'), { recursive: true });
  assert.equal(run(folder, '--haric', 'taslak').status, 0);
  assert.deepEqual(await search(output, 'kitaptan '), []);
  assert.deepEqual(await search(output, 'defterler'), ['']);
  // Meta, bir öbek, bir sayfa, betik ve kullanıcının dosyası.
  assert.equal(readdirSync(output).length, 5);
});

test('yanlış kullanım 2, dizinlenecek sayfa yoksa 1', (t) => {
  const folder = site(t, { 'a.html': '' });
  assert.equal(run().status, 2);
  assert.equal(run(join(folder, 'yok')).status, 2);
  assert.equal(run(folder, '--klasor', '../disari').status, 2);
  assert.equal(run(folder, '--boyle-bir-secenek-yok').status, 2);
  assert.equal(run(folder, '--haric', 'a.html').status, 1);
  assert.equal(run('--help').status, 0);
});


test('desenler birleşir, hariç tutulan klasör atlanır', (t) => {
  const root = site(t, { 'a/x.html': 'Kitap', 'a/alt/y.html': 'Kitap', 'b.htm': 'Kitap', 'c.html': 'Kitap' });
  const result = run(root, '--desen', 'a/**/*.html', '--desen', 'b.htm', '--haric', 'a/alt', '--lang', 'tr');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^2 sayfa,/);
  assert.equal(run(root, '--desen', 'eksik/**').status, 1);
});

test('çıktı varsayılan İngilizce, --lang tr ile Türkçe', (t) => {
  const root = site(t, { 'a.html': 'Kitap', 'taslak/b.html': 'Kitap' });
  const english = run(root, '--exclude', 'taslak', '--content', 'main', '--pattern', '**/*.html', '--out', 'index');
  assert.equal(english.status, 0, english.stderr);
  assert.match(english.stdout, /^1 page, \d+ words, \d+ roots\. /);
  assert.ok(existsSync(join(root, 'index', 'arabul.js')));
  assert.match(run('--help').stdout, /^Usage: arabul <site folder>/);
  assert.match(run(join(root, 'yok')).stderr, /^no such folder: [^]*Usage: /);
  assert.match(run('--help', '--lang', 'tr').stdout, /^Kullanım: arabul <site klasörü>/);
  assert.match(run(join(root, 'yok'), '--lang=tr').stderr, /^klasör yok: /);
  assert.equal(run(root, '--lang', 'de').status, 2);
});
