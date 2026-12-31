import assert from 'node:assert/strict';
import { test } from 'node:test';

import { extract } from '../src/build/html.ts';
import { buildIndex, type Source } from '../src/build/index.ts';
import { readChunk, readMeta, writeChunk, writeMeta } from '../src/format.ts';
import { lower, plain, words } from '../src/lang/letters.ts';
import { findRoots } from '../src/lang/stemmer.ts';
import { distance } from '../src/search/distance.ts';
import { Searcher } from '../src/search/searcher.ts';

const page = (url: string, title: string, ...sections: [heading: string, text: string][]): Source => ({
  url, title, turkish: true, sections: sections.map(([heading, text]) => ({ id: heading ? lower(heading).replaceAll(' ', '-') : null, heading, text })),
});

const SITE: Source[] = [
  page('kitaplik/', 'Kitaplık', ['', 'Okuduğum kitapların listesi.'], ['Bu yıl okuduklarım', 'Öğrencilere önerdiğim üç kitap var.']),
  page('raf/', 'Duvar rafı', ['', 'Rafa yirmi kitap sığıyor, ağaçtan yaptım.'], ['Ölçüler', 'Raf doksan santim uzunluğunda.']),
  page('bahce/', 'Bahçedeki ağaçlar', ['', 'Elma ağacını budadık. Şehrin gürültüsü buraya gelmiyor.']),
  page('hal/', 'Pazar', ['', 'Hal binasında saat dokuzda toplandık, elmalar ucuzdu.']),
];

function searcher(sources: Source[], loaded: string[] = []): Searcher {
  const { files } = buildIndex(sources);
  return new Searcher(async (name) => {
    loaded.push(name);
    const file = files.get(name);
    if (!file) throw new Error(`yok: ${name}`);
    return file;
  });
}

const site = searcher(SITE);
const urls = async (query: string): Promise<string[]> => (await site.search(query)).hits.map(({ url }) => url.replace(/#.*/, ''));

test('çekimli sözcük, kökü başka çekimle geçen sayfayı bulur', async () => {
  assert.deepEqual((await urls('kitaplarımızdan')).sort(), ['kitaplik/', 'raf/']);
  assert.deepEqual(await urls('ağaca'), ['bahce/', 'raf/']);
  assert.deepEqual(await urls('şehir'), ['bahce/']);
  assert.deepEqual(await urls('şehirlerdeki'), ['bahce/']);
  assert.deepEqual(await urls('okuyanlar'), ['kitaplik/']);
});

test('Türkçe harfler olmadan yazılınca', async () => {
  assert.deepEqual(await urls('ogrenci'), ['kitaplik/']);
  assert.deepEqual(await urls('ogrencilerimizin'), ['kitaplik/']);
  assert.deepEqual(await urls('AĞACLARIN'), ['bahce/', 'raf/']);
  assert.deepEqual(await urls('ISTANBUL'), []);
});

test('iki köke de gidebilen sözcük ikisini de arar', async () => {
  const both = searcher([page('raft/', 'Raft', ['', 'Raft bir uzlaşma yöntemi.']), page('raf/', 'Raf', ['', 'Raflar duvarda.']), page('tur/', 'Tur', ['', 'Bir tur döndü.']), page('tür/', 'Tür', ['', 'Yeni bir tür.'])]);
  const found = async (query: string): Promise<string[]> => (await both.search(query)).hits.map(({ url }) => url).sort();
  assert.deepEqual(await found('rafta '), ['raf/', 'raft/']);
  assert.deepEqual(await found('turde '), ['tur/', 'tür/']);
  assert.deepEqual(await found('türde '), ['tür/']);
});

test('yazım hatası düzeltilir ve söylenir', async () => {
  const { hits, corrected } = await site.search('ögrencliere ');
  assert.equal(hits[0]?.url, 'kitaplik/#bu-yıl-okuduklarım'.replace('bu-yıl-okuduklarım', encodeURIComponent('bu-yıl-okuduklarım')));
  assert.deepEqual(corrected, [{ typed: 'ögrencliere', used: 'öğrencilere' }]);
  // İkisi de bir harf uzakta, eksik harf daha olası.
  const both = searcher([page('a/', 'Yazı', ['', 'Yazı yazı.']), page('b/', 'Yazı', ['', 'Yazıcı ile yazı.'])]);
  assert.deepEqual((await both.search('yazcı ')).corrected, [{ typed: 'yazcı', used: 'yazıcı' }]);
});

test('yazımı süren sözcüğün devamı eşleşir, bitmişinki eşleşmez', async () => {
  assert.deepEqual(await urls('doks'), ['raf/']);
  assert.deepEqual(await urls('doks '), []);
});

test('birden çok sözcük, tırnak ve eksi', async () => {
  assert.deepEqual(await urls('kitap raf'), ['raf/']);
  assert.deepEqual(await urls('"elma ağacı"'), ['bahce/']);
  assert.deepEqual(await urls('"ağacı elma"'), []);
  assert.deepEqual(await urls('elma -bahçe'), ['hal/']);
  assert.deepEqual(await urls('kitap ve raf'), ['raf/']);
  assert.deepEqual(await urls('-kitap'), []);
  assert.deepEqual(await urls('  ?! '), []);
});

test('alıntı eşleşmeyi ekiyle birlikte işaretler, bağlantı başlığa gider', async () => {
  const { hits } = await site.search('öneri öğrenci');
  assert.equal(hits[0]!.section, 'Bu yıl okuduklarım');
  assert.deepEqual(hits[0]!.excerpt.filter(({ match }) => match).map(({ text }) => text), ['Öğrencilere', 'önerdiğim']);
  assert.equal(hits[0]!.excerpt.map(({ text }) => text).join(''), 'Öğrencilere önerdiğim üç kitap var.');
});

/** Dizinsiz, her sayfayı baştan okuyan arama. Sitede geçen bir sözcük bekler. */
function slowly(sources: Source[], word: string): string[] {
  const texts = sources.map(({ url, title, sections }) => ({ url, list: words([title, ...sections.flatMap(({ heading, text }) => [heading, text])].join('\n')) }));
  const roots = findRoots(texts.flatMap(({ list }) => list));
  const wanted = new Set([roots.get(word)]);
  // Türkçe harfsiz yazılan sorgu, harfli yazılışları da arar.
  if (plain(word) === word) for (const [form, root] of roots) if (plain(form) === word || plain(root) === word) wanted.add(root);
  return texts.filter(({ list }) => list.some(({ text }) => wanted.has(roots.get(text)))).map(({ url }) => url).sort();
}

test('rastgele sitelerde dizin, sayfaları tek tek okumakla aynı sonucu verir', async () => {
  let seed = 11;
  const pick = <T>(list: readonly T[]): T => list[(seed = (seed * 48271) % 2147483647) % list.length]!;
  const vocabulary = 'kitap kitabı kitaplar ağaç ağacın ağaçtan şehir şehri saat saati ben bana su suyu git gidiyor gitti on ön onlar öner önce aç ac açık yaz yazdı yazın yazılım kod kodu model blurb blurbu blurblar zeytin'.split(' ');
  for (let round = 0; round < 60; round++) {
    const texts = Array.from({ length: 12 }, () => Array.from({ length: 6 }, () => pick(vocabulary)));
    const sources = texts.map(([title, ...rest], i) => page(`s${i}/`, title!, ['', rest.join(' ')]));
    const search = searcher(sources);
    for (const word of new Set(texts.flat())) {
      const { hits, corrected } = await search.search(`${word} `, 100);
      assert.deepEqual(hits.map(({ url }) => url).sort(), slowly(sources, word), word);
      assert.deepEqual(corrected, []);
    }
  }
});

test('büyük sitede arama yalnızca gereken öbekleri indirir', async () => {
  const letters = 'bcdfgklmnprstvyz';
  const word = (n: number): string => [n % 16, (n >> 4) % 16, (n >> 8) % 16].map((i) => `${letters[i]}a`).join('');
  const sources = Array.from({ length: 300 }, (_, i) => page(`s${i}/`, `Sayfa ${i}`, ['', Array.from({ length: 200 }, (_, j) => word(i * 13 + j * 7)).join(' ')]));
  const loaded: string[] = [];
  const search = searcher(sources, loaded);
  const { total } = await search.search(`${word(1300)} `, 3);
  assert.ok(total > 0);
  assert.ok(buildIndex(sources).files.size > 306);
  assert.ok(loaded.length <= 1 + 3 + 3, loaded.join(' '));
});

test('indirilemeyen dosya sonraki aramada yeniden denenir', async () => {
  const { files } = buildIndex(SITE);
  let broken = true;
  const search = new Searcher(async (name) => {
    if (broken) throw new Error('bağlantı yok');
    return files.get(name)!;
  });
  await assert.rejects(search.search('kitap'), /bağlantı yok/);
  broken = false;
  assert.equal((await search.search('kitap')).total, 2);
});

test('dizin biçimi yazılıp okununca değişmez, kesilmişi okunmaz', () => {
  const chunk = {
    entries: [
      { root: 'ağaç', forms: ['ağacı', 'ağaçlar'], pages: [{ page: 0, occurrences: [{ at: 0, heading: true }, { at: 300, heading: false }] }, { page: 70_000, occurrences: [{ at: 9, heading: false }] }] },
      { root: 'ben', forms: [], pages: [] },
    ],
    elsewhere: [{ form: 'bana', root: 'ben' }],
  };
  const bytes = writeChunk(chunk);
  assert.deepEqual(readChunk(bytes), chunk);
  for (let length = 0; length < bytes.length; length++) assert.throws(() => readChunk(bytes.subarray(0, length)), RangeError);
  const meta = { lengths: [5, 100_000], titles: [1, 2], pages: ['s-1.gz', 's-2.gz'], chunks: [{ first: '', file: 'k-1.gz' }] };
  assert.deepEqual(readMeta(writeMeta(meta)), meta);
});

test('harf uzaklığı', () => {
  assert.equal(distance('kitap', 'kitap', 2), 0);
  assert.equal(distance('kitap', 'kiatp', 2), 1);
  assert.equal(distance('kitap', 'kitaplık', 2), 3);
  assert.equal(distance('kalem', 'kelam', 2), 2);
});

test('HTML: gezinti ve gizli metin girmez, başlıklar ayrılır', () => {
  const page = extract(`<!doctype html><html lang="tr"><title>Site: Yazı</title><nav>Menü</nav><main><h1>Yazı</h1><p>Gi<b>ri</b>ş metni.</p>
    <h2 id="son">Sonuç <a href="#son">#</a></h2><ul><li>bir</li><li>iki</li></ul><script>x</script><p hidden>gizli</p><div data-arama="yok">özel</div></main><footer>Alt</footer>`);
  assert.deepEqual(page, { title: 'Yazı', turkish: true, sections: [{ id: null, heading: '', text: 'Giriş metni.' }, { id: 'son', heading: 'Sonuç', text: 'bir iki' }] });
  assert.equal(extract('<meta name="robots" content="noindex"><p>x</p>'), null);
  assert.equal(extract('<html lang="en"><body><p>Word</p>')!.turkish, false);
  assert.equal(extract('<div class="a yazi">içerik</div><p>dışarı</p>', '.yazi')!.sections[0]!.text, 'içerik');
});
