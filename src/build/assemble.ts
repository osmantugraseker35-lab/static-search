import { type Chunk, chunkOf, type Entry, type Page, placed, writeChunk, writeMeta } from '../format.ts';
import { plain, words } from '../lang/letters.ts';
import { findRoots } from '../lang/stemmer.ts';
import type { Extracted } from './html.ts';

export interface Source extends Extracted {
  /** Sitenin köküne göre. */
  url: string;
}

export interface Built {
  files: Map<string, Uint8Array>;
  pages: number;
  words: number;
  roots: number;
}

/** Öbeğin sıkıştırılmadan önceki yaklaşık boyu. */
const CHUNK = 16 << 10;

/** Dosyanın adı ve diske yazılacak hâli. Tarayıcıda ve Node'da ayrı. */
export interface Packing {
  name(prefix: string, data: Uint8Array): string;
  pack(data: Uint8Array): Uint8Array;
}

interface Read {
  page: Page;
  words: ReturnType<typeof placed>;
  titleLength: number;
  /** Başlık olan satırlar, yerleriyle. */
  headings: [from: number, to: number][];
  turkish: boolean;
}

function readSource({ url, title, sections, turkish }: Source): Read {
  const page: Page = { url, title, text: title, sections: [] };
  const titleLength = words(title).length;
  const headings: Read['headings'] = [];
  let at = titleLength;
  for (const { id, heading, text } of sections) {
    for (const [line, isHeading] of [[heading, true], [text, false]] as const) {
      if (line === '') continue;
      page.text += `\n${line}`;
      at++;
      const end = at + words(line).length;
      if (isHeading) {
        if (id) page.sections.push([at, id, heading]);
        headings.push([at, end]);
      }
      at = end;
    }
  }
  return { page, words: placed(page.text), titleLength, headings, turkish };
}

/** Sayfalardan dizin dosyalarını üretir. Diske yazmaz. */
export function assemble(sources: Source[], { name, pack }: Packing): Built {
  const reads = sources.map(readSource);
  const roots = findRoots(reads.filter(({ turkish }) => turkish).flatMap((read) => read.words));

  const entries = new Map<string, Entry & { formSet: Set<string> }>();
  reads.forEach(({ words: list, headings, turkish }, page) => {
    let heading = 0;
    list.forEach(({ text, at }) => {
      while (heading < headings.length && at >= headings[heading]![1]) heading++;
      const root = turkish ? roots.get(text)! : text;
      let entry = entries.get(root);
      if (!entry) entries.set(root, (entry = { root, forms: [], pages: [], formSet: new Set() }));
      entry.formSet.add(text);
      if (entry.pages.at(-1)?.page !== page) entry.pages.push({ page, occurrences: [] });
      entry.pages.at(-1)!.occurrences.push({ at, heading: heading < headings.length && at >= headings[heading]![0] });
    });
  });

  const byKey = (a: string, b: string): number => {
    const [x, y] = [plain(a), plain(b)];
    return x < y || (x === y && a < b) ? -1 : 1;
  };
  const sorted = [...entries.values()].sort((a, b) => byKey(a.root, b.root));
  const chunks: (Chunk & { first: string })[] = [];
  let size = Infinity;
  for (const { root, formSet, pages } of sorted) {
    const key = plain(root);
    // Yazılışı aynı görünen kökler (ac, aç) ayrı öbeğe düşmemeli.
    if (size > CHUNK && plain(chunks.at(-1)?.entries.at(-1)?.root ?? '') !== key) {
      chunks.push({ first: chunks.length === 0 ? '' : key, entries: [], elsewhere: [] });
      size = 0;
    }
    const forms = [...formSet].filter((form) => form !== root).sort(byKey);
    chunks.at(-1)!.entries.push({ root, forms, pages });
    size += root.length + forms.length * 4 + pages.reduce((sum, { occurrences }) => sum + 2 + occurrences.length * 1.5, 0);
  }
  chunks.forEach((chunk, i) => {
    for (const { root, forms } of chunk.entries) for (const form of forms) {
      const home = chunkOf(plain(form), chunks);
      if (home !== i) chunks[home]!.elsewhere.push({ form, root });
    }
  });

  const files = new Map<string, Uint8Array>();
  const store = (prefix: string, data: Uint8Array): string => {
    const file = name(prefix, data);
    files.set(file, pack(data));
    return file;
  };
  const encoder = new TextEncoder();
  const meta = writeMeta({
    lengths: reads.map((read) => read.words.length),
    titles: reads.map(({ titleLength }) => titleLength),
    pages: reads.map(({ page }) => store('s', encoder.encode(JSON.stringify(page)))),
    chunks: chunks.map((chunk) => ({ first: chunk.first, file: store('k', writeChunk(chunk)) })),
  });
  files.set('dizin.gz', pack(meta));
  return { files, pages: reads.length, words: reads.reduce((sum, read) => sum + read.words.length, 0), roots: entries.size };
}
