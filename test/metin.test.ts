import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { words } from '../site/metin.ts';
import { TEXT } from '../src/ui/text.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('iki dilin anahtarları aynı ve boş yazı yok', () => {
  for (const { en, tr } of [words, TEXT]) {
    assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
    for (const set of [en, tr]) for (const [key, value] of Object.entries(set)) assert.ok(value !== '', key);
  }
});

test('sayfadaki her anahtarın çevirisi var', () => {
  const page = read('../site/ana.html');
  const keys = [...page.matchAll(/data-t(?:-html)?="([^"]+)"/g)].map((m) => m[1]!);
  for (const [, list] of page.matchAll(/data-t-attr="([^"]+)"/g)) keys.push(...list!.split(';').map((pair) => pair.split(':')[1]!));
  for (const key of keys) assert.ok(key in words.en, key);
});

// Örnek sorgular Türkçe kalır, aramanın konusu onlar.
test('arayüz kodunda Türkçe yazı yalnızca sözlükte', () => {
  for (const path of ['../site/ana.ts', '../site/kendi.ts', '../site/tema.ts', '../src/ui/element.ts']) {
    const code = read(path).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1');
    assert.equal(code.match(/(['"`])(?:(?!\1)[^\\\n]|\\.)*?[çğışöüÇĞİŞÖÜ](?:(?!\1)[^\\\n]|\\.)*\1/g), null, path);
  }
});
