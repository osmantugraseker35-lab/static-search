import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deflateRawSync } from 'node:zlib';

import { readFile } from '../site/oku.ts';

function zip(files: Record<string, string>): Uint8Array {
  const parts: Buffer[] = [];
  const list: Buffer[] = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = deflateRawSync(text);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(Buffer.byteLength(name), 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(Buffer.byteLength(name), 28);
    entry.writeUInt32LE(at, 42);
    parts.push(local, Buffer.from(name), data);
    list.push(entry, Buffer.from(name));
    at += 30 + Buffer.byteLength(name) + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...list, end]);
}

test('metin dosyası, eski kodlamayla da', async () => {
  const [utf] = await readFile('not.txt', new TextEncoder().encode('Şu ağaç\nyaşlı.\n\nİkinci paragraf.'));
  assert.deepEqual(utf!.sections.map(({ text }) => text), ['Şu ağaç yaşlı.', 'İkinci paragraf.']);
  const [old] = await readFile('eski.txt', Uint8Array.from([0xde, 0x75, 0x20, 0x61, 0xf0, 0x61, 0xe7, 0xfd]));
  assert.equal(old!.sections[0]!.text, 'Şu ağaçı');
});

test('Markdown başlıkları', async () => {
  const [page] = await readFile('a.md', new TextEncoder().encode('# Giriş\nMetin.\n\n## Son ##\n\nBitti.'));
  assert.deepEqual(page!.sections.map(({ heading, text }) => heading || text), ['Giriş', 'Metin.', 'Son', 'Bitti.']);
});

test('Word belgesi', async () => {
  const xml = '<w:document><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Ödev</w:t></w:r></w:p><w:p><w:r><w:t xml:space="preserve">Kitap </w:t></w:r><w:r><w:t>lar &amp; defter</w:t><w:tab/><w:t>son</w:t></w:r></w:p></w:body></w:document>';
  const [page] = await readFile('odev.docx', zip({ '[Content_Types].xml': '', 'word/document.xml': xml }));
  assert.deepEqual(page!.sections, [{ id: 'b1', heading: 'Ödev', text: '' }, { id: null, heading: '', text: 'Kitap lar & defter son' }]);
  await assert.rejects(readFile('bozuk.docx', new Uint8Array(100)));
});

test('EPUB bölümleri sırasıyla gelir', async () => {
  const chapter = (name: string): string => `<?xml version="1.0"?><html><head><title>Kitap</title></head><body><h2>${name}</h2><p>${'Uzunca bir paragraf. '.repeat(4)}</p></body></html>`;
  const pages = await readFile('k.epub', zip({
    'META-INF/container.xml': '<rootfile full-path="OEBPS/icerik.opf"/>',
    'OEBPS/icerik.opf': '<dc:title>Kitap</dc:title><item id="b" href="b%20iki.xhtml"/><item href="a.xhtml" id="a"/><itemref idref="a"/><itemref linear="yes" idref="b"/>',
    'OEBPS/a.xhtml': chapter('İlk'),
    'OEBPS/b iki.xhtml': chapter('İkinci'),
  }));
  assert.deepEqual(pages.map(({ title }) => title), ['Kitap: İlk', 'Kitap: İkinci']);
});
