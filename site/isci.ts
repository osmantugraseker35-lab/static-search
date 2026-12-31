/** Kullanıcının dosyalarını okuyup dizinler. Uzun sürebildiği için sayfadan ayrı çalışır. */
import { assemble, type Source } from '../src/build/assemble.ts';
import { readFile } from './oku.ts';

export interface Order {
  /** Önceden okunmuş olanlar. */
  sources: Source[];
  files: File[];
  /** Kitabın adsız bölümünün başlığı, `{n}` sıra numarası. */
  chapter: string;
}

export interface Answer {
  sources: Source[];
  index: Map<string, Uint8Array>;
  /** Okunamayan dosyaların adları. */
  unread: string[];
}

self.onmessage = async ({ data: { sources, files, chapter } }: MessageEvent<Order>) => {
  const unread: string[] = [];
  for (const file of files) {
    try {
      const read = (await readFile(file.name, new Uint8Array(await file.arrayBuffer()), chapter)).filter(({ sections }) => sections.length > 0);
      if (read.length === 0) unread.push(file.name);
      sources.push(...read);
    } catch (error) {
      console.warn(file.name, error);
      unread.push(file.name);
    }
  }
  sources.forEach((source, i) => (source.url = `#${i}`));
  let count = 0;
  const { files: index } = assemble(sources, { name: (prefix) => `${prefix}${count++}`, pack: (data) => data });
  self.postMessage({ sources, index, unread } satisfies Answer);
};
