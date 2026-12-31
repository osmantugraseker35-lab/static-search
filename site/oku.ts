import type { Source } from '../src/build/assemble.ts';
import { extract, type Section } from '../src/build/html.ts';

/** Sayfada seçilebilen dosya türleri. */
export const ACCEPT = '.txt,.md,.markdown,.srt,.html,.htm,.docx,.epub';

const tidy = (text: string): string => text.replace(/\s+/g, ' ').trim();
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (text: string): string =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, decimal, name) => (name ? (ENTITIES[name] ?? all) : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))));

/** Eski Türkçe metinler UTF-8 değildir. */
export function decode(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1254').decode(bytes);
  }
}

/** Zip içindeki dosyalar. Yalnızca istenen açılır. */
export function unzip(bytes: Uint8Array): Map<string, () => Promise<Uint8Array>> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('zip değil');
  const files = new Map<string, () => Promise<Uint8Array>>();
  let at = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const [method, size, name, extra, comment, local] = [view.getUint16(at + 10, true), view.getUint32(at + 20, true), view.getUint16(at + 28, true), view.getUint16(at + 30, true), view.getUint16(at + 32, true), view.getUint32(at + 42, true)];
    files.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + name)), async () => {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = bytes.slice(start, start + size);
      if (method === 0) return data;
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    });
    at += 46 + name + extra + comment;
  }
  return files;
}

/** Satırlar ve başlıklar. Her paragraf ayrı durur ki açılan metin okunabilsin. */
function sectionsOf(lines: Iterable<{ text: string; heading: boolean }>): Section[] {
  const sections: Section[] = [];
  let count = 0;
  for (const { text, heading } of lines) {
    if (text === '') continue;
    sections.push(heading ? { id: `b${++count}`, heading: text, text: '' } : { id: null, heading: '', text });
  }
  return sections;
}

function* textLines(text: string, markdown: boolean): Generator<{ text: string; heading: boolean }> {
  for (const block of text.split(/\r?\n\s*\n/)) {
    const lines = block.split(/\r?\n/);
    const title = markdown ? /^#{1,6}\s+(.*?)\s*#*$/.exec(lines[0]!) : null;
    if (title) yield { text: tidy(title[1]!), heading: true };
    yield { text: tidy(lines.slice(title ? 1 : 0).join(' ')), heading: false };
  }
}

function* wordLines(xml: string): Generator<{ text: string; heading: boolean }> {
  let [text, heading] = ['', false];
  for (const [tag, style, run] of xml.matchAll(/<\/w:p>|<w:pStyle w:val="([^"]*)"|<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\b[^>]*>/g)) {
    if (tag === '</w:p>') {
      yield { text: tidy(text), heading };
      [text, heading] = ['', false];
    } else if (style !== undefined) heading = /^(heading|title|balk|konu)/i.test(style);
    else text += run === undefined ? ' ' : unescape(run);
  }
}

async function readEpub(name: string, files: ReturnType<typeof unzip>, chapter: string): Promise<Source[]> {
  const text = async (path: string): Promise<string> => decode(await files.get(path)!());
  const root = /full-path="([^"]+)"/.exec(await text('META-INF/container.xml'))![1]!;
  const book = await text(root);
  const title = tidy(unescape(/<dc:title[^>]*>([^<]*)</.exec(book)?.[1] ?? '')) || name;
  const items = new Map([...book.matchAll(/<(?:\w+:)?item\s[^>]*>/g)].map(([tag]) => [/\sid="([^"]*)"/.exec(tag)?.[1], /\shref="([^"]*)"/.exec(tag)?.[1]]));
  const chapters: Source[] = [];
  for (const [, id] of book.matchAll(/<(?:\w+:)?itemref\s[^>]*?idref="([^"]*)"/g)) {
    const href = items.get(id);
    const path = href && decodeURIComponent(new URL(unescape(href), `https://kitap/${root}`).pathname.slice(1));
    if (!path || !files.has(path)) continue;
    const page = extract((await text(path)).replace(/^\s*<\?xml[^>]*>/, ''));
    if (!page?.sections.some((section) => section.text.length > 40)) continue;
    const heading = page.title && page.title !== title ? page.title : (page.sections.find((section) => section.heading)?.heading ?? chapter.replace('{n}', String(chapters.length + 1)));
    chapters.push({ ...page, turkish: true, title: `${title}: ${heading}`, url: '' });
  }
  return chapters;
}

/** Seçilen dosyanın aranacak metni. Kitabın her bölümü ayrı gelir. */
export async function readFile(file: string, bytes: Uint8Array, chapter = '{n}. bölüm'): Promise<Source[]> {
  const name = file.replace(/\.\w+$/, '');
  const type = file.slice(name.length + 1).toLowerCase();
  if (type === 'epub') return readEpub(name, unzip(bytes), chapter);
  if (type === 'html' || type === 'htm') {
    const page = extract(decode(bytes));
    return page ? [{ ...page, title: page.title || name, url: '' }] : [];
  }
  let lines: Iterable<{ text: string; heading: boolean }>;
  if (type === 'docx') {
    const body = unzip(bytes).get('word/document.xml');
    if (!body) throw new Error('Word belgesi değil');
    lines = wordLines(decode(await body()));
  } else lines = textLines(decode(bytes), type.startsWith('m'));
  return [{ title: name, turkish: true, sections: sectionsOf(lines), url: '' }];
}
