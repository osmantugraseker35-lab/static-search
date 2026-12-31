import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { plain, words } from '../src/lang/letters.ts';
import { ROOTS } from '../src/lang/roots.ts';
import { findRoots } from '../src/lang/stemmer.ts';
import { candidates, GRAMMAR, isVowel, spell, split, type State } from '../src/lang/suffixes.ts';

/** Tohumu aynıysa aynı sayılar (mulberry32). */
function randomizer(seed: number): (limit: number) => number {
  return (limit) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % limit;
  };
}

/** Çözümleyicinin tersi: kökten başlayıp tablodan rastgele ek seçerek sözcük üretir. */
function inflect(root: string, kind: 'ad' | 'eylem', pick: (limit: number) => number): string {
  let word = root;
  let state: State = kind;
  while (state !== 'son') {
    const [, to, suffixes] = pickFrom(GRAMMAR.filter(([from]) => from === state), pick);
    const suffix = pickFrom(suffixes, pick);
    state = to;
    if (suffix === '') continue;
    if (suffix === 'yor') {
      // Daralma: bekle → bekliyor
      const base = isVowel(word.at(-1)) ? (/[ae]$/.test(word) ? word.slice(0, -1) : word) : word;
      const narrow = /[ıiuü]$/.test(base) ? base : spell('(I)mIz', isVowel(base.at(-1)) ? `${base}l` : base)?.slice(0, -3).padStart(1);
      if (!narrow) return word;
      word = `${/[ıiuü]$/.test(base) ? base : base + narrow}yor`;
      continue;
    }
    const form = spell(suffix, word);
    if (form === null) return '';
    // Ekteki -k ünlüden önce yumuşar: yapacak → yapacağım
    if (word !== root && word.endsWith('k') && isVowel(form[0])) word = `${word.slice(0, -1)}ğ`;
    word += form;
  }
  return word;
}

function pickFrom<T>(list: readonly T[], pick: (limit: number) => number): T {
  return list[pick(list.length)]!;
}

test('tablodan üretilen her çekimin kökü geri bulunur', () => {
  const pick = randomizer(7);
  let tried = 0;
  const lost: string[] = [];
  for (const [stem, root] of ROOTS) {
    if (stem.length < 2) continue;
    for (const kind of ['ad', 'eylem'] as const) {
      if (!(kind === 'ad' ? root.noun : root.verb)) continue;
      for (let i = 0; i < 12; i++) {
        const word = inflect(stem, kind, pick);
        if (word === '') continue;
        tried++;
        assert.ok(candidates(word).some((candidate) => candidate.stem === stem && candidate.kind === kind), `${stem} → ${word}`);
        if (!candidates(plain(word), true).some((candidate) => plain(candidate.stem) === plain(stem) && candidate.kind === kind)) lost.push(`${stem} → ${plain(word)}`);
      }
    }
  }
  assert.ok(tried > 20_000, String(tried));
  assert.deepEqual(lost, []);
});

const rootOf = (word: string): string => findRoots(words(word)).get(word)!;

test('ses olayları', () => {
  const expected = {
    kitabı: 'kitap', ağacın: 'ağaç', rengi: 'renk', gidiyor: 'git', yaptığını: 'yap', şehrimizde: 'şehir', hakkımız: 'hak', saatleri: 'saat',
    kontrolü: 'kontrol', kaydı: 'kayıt', kaybını: 'kayıp', bekliyoruz: 'bekle', söylüyor: 'söyle', diyor: 'de', okuyacağım: 'oku', suyu: 'su',
    kitaplarımızdakilerden: 'kitap', yapamayacaklarmış: 'yap', evindeyken: 'ev', görüldüğünde: 'gör', açılabilir: 'aç',
  };
  for (const [word, root] of Object.entries(expected)) assert.equal(rootOf(word), root, word);
});

test('ek gibi biten kökler bozulmaz', () => {
  for (const word of 'kadın yarın altın elma adam kalem deniz dünya orman masa sınav makine anne'.split(' ')) assert.equal(rootOf(word), word);
});

test('sözlükte olmayan kök metinden öğrenilir', () => {
  const roots = findRoots(words("Tolga'nın blurbu kısa. Blurb nedir? Blurblar burada, blurbda yok. Tolganın yazısı."));
  assert.equal(roots.get('tolganın'), 'tolga');
  for (const word of ['blurb', 'blurbu', 'blurblar', 'blurbda']) assert.equal(roots.get(word), 'blurb');
});

/** Elle öbeklenmiş sözcükler. Biçim `olcum/README.md` içinde. */
export function score(file: string, stem: (word: string) => string): { found: number; right: number } {
  const items = readFileSync(new URL(`../olcum/${file}`, import.meta.url), 'utf8').trim().split('\n')
    .flatMap((line, family) => line.split(' / ').flatMap((group, n) => group.trim().split(' ').map((word) => ({ family, group: `${family}.${n}`, root: stem(word) }))));
  let [wanted, hit, wrong] = [0, 0, 0];
  items.forEach((a, i) => {
    for (const b of items.slice(i + 1)) {
      if (a.group === b.group) {
        wanted++;
        if (a.root === b.root) hit++;
      } else if (a.family !== b.family && a.root === b.root) {
        wrong++;
      }
    }
  });
  return { found: hit / wanted, right: hit / (hit + wrong) };
}

test('elle işaretlenmiş örneklerdeki başarı düşmez', () => {
  for (const file of ['isaretli-1.txt', 'isaretli-2.txt']) {
    const all = readFileSync(new URL(`../olcum/${file}`, import.meta.url), 'utf8').replaceAll('/', ' ');
    const roots = findRoots(words(all));
    const { found, right } = score(file, (word) => roots.get(word)!);
    assert.ok(found > 0.95, `${file}: ${found}`);
    assert.ok(right > 0.99, `${file}: ${right}`);
  }
});

test('sözcük, bilinen köküne göre yazıldığı harflerle parçalanır', () => {
  assert.deepEqual(split('kanatlarımızdakilerden', 'kanat'), { body: 'kanat', parts: ['lar', 'ımız', 'daki', 'ler', 'den'] });
  assert.deepEqual(split('çöktüğünde', 'çök'), { body: 'çök', parts: ['tüğ', 'ün', 'de'] });
  assert.deepEqual(split('kitabı', 'kitap'), { body: 'kitab', parts: ['ı'] });
  assert.deepEqual(split('ucagin', 'uçak'), { body: 'ucag', parts: ['in'] });
  assert.deepEqual(split('kanat', 'kanat'), { body: 'kanat', parts: [] });
  assert.equal(split('kanat', 'raf'), null);
});
