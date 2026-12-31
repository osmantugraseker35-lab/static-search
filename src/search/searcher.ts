import { type Chunk, chunkOf, type Entry, type Meta, type Page, placed, readChunk, readMeta } from '../format.ts';
import { plain } from '../lang/letters.ts';
import { type Candidate, candidates } from '../lang/suffixes.ts';
import { distance } from './distance.ts';
import { parseQuery, type Term } from './query.ts';

export interface Hit {
  url: string;
  title: string;
  /** Eşleşmenin bulunduğu başlık. */
  section: string | null;
  excerpt: { text: string; match: boolean }[];
  score: number;
  page: Page;
  /** Sayfada eşleşen sözcüklerin yerleri. */
  at: Set<number>;
}

export interface Results {
  total: number;
  hits: Hit[];
  /** Dizinde olmadığı için en yakın yazılışıyla aranan sözcükler. */
  corrected: { typed: string; used: string }[];
  /** Aranan sözcükler ve dizinde vardıkları kökler. Yazımı süren sözcüğün kökü olmayabilir. */
  understood: { word: string; root: string | null }[];
}

interface Weighted {
  entry: Entry;
  weight: number;
}

interface Resolved {
  entries: Weighted[];
  root?: string;
  used?: string;
}

/** Sayfada geçtiği yerler ve ağırlıkları. */
type Places = Map<number, number>;

const TITLE = 8;
const HEADING = 3;
const [K1, B] = [1.2, 0.6];
const EXCERPT = 28;
/** Yazımı süren sözcük için en çok bu kadar öbek indirilir. */
const PREFIX_CHUNKS = 4;

const END = '\uffff';

export class Searcher {
  private readonly load: (name: string) => Promise<Uint8Array>;
  private readonly cache = new Map<string, Promise<unknown>>();

  /** `load` dizin klasöründeki dosyayı getirir. */
  constructor(load: (name: string) => Promise<Uint8Array>) {
    this.load = load;
  }

  /** Arama başlamadan çağrılırsa ilk sonuç çabuk gelir. */
  async warm(): Promise<void> {
    await this.meta();
  }

  async search(query: string, limit = 10): Promise<Results> {
    const terms = parseQuery(query);
    const wanted = terms.filter(({ excluded }) => !excluded);
    if (wanted.length === 0) return { total: 0, hits: [], corrected: [], understood: [] };
    const meta = await this.meta();
    const resolved = new Map<string, Resolved>();
    const [found, unwanted] = await Promise.all([
      Promise.all(wanted.map((term) => this.pagesOf(term, meta, resolved))),
      Promise.all(terms.filter(({ excluded }) => excluded).map((term) => this.pagesOf(term, meta, new Map()))),
    ]);

    const count = meta.pages.length;
    const average = meta.lengths.reduce((sum, length) => sum + length, 0) / count || 1;
    const rarity = found.map((pages) => Math.log(1 + (count - pages.size + 0.5) / (pages.size + 0.5)));
    const scores: { page: number; matched: number; score: number }[] = [];
    for (const page of new Set(found.flatMap((pages) => [...pages.keys()]))) {
      if (unwanted.some((pages) => pages.has(page))) continue;
      let [score, matched] = [0, 0];
      found.forEach((pages, i) => {
        const places = pages.get(page);
        if (!places) return;
        matched++;
        let weight = 0;
        for (const each of places.values()) weight += each;
        score += (rarity[i]! * weight * (K1 + 1)) / (weight + K1 * (1 - B + (B * meta.lengths[page]!) / average));
        const next = found[i + 1]?.get(page);
        if (next) score += (0.8 * Math.min(rarity[i]!, rarity[i + 1]!)) / nearest(places, next);
      });
      scores.push({ page, matched, score });
    }
    // Bütün sözcüklerin geçtiği sayfa varken eksik olanlar gösterilmez.
    const most = Math.max(0, ...scores.map(({ matched }) => matched));
    const best = scores.filter(({ matched }) => matched === most).sort((a, b) => b.score - a.score || a.page - b.page);
    const hits = best.slice(0, limit).map(async ({ page, score }): Promise<Hit> => {
      const places = found.map((pages) => pages.get(page) ?? new Map<number, number>());
      const text = await this.page(meta.pages[page]!);
      return { ...describe(text, places, meta.titles[page]!), score, page: text, at: new Set(places.flatMap((each) => [...each.keys()])) };
    });
    const asked = [...new Set(wanted.flatMap((term) => term.words))].map((word) => ({ word, ...resolved.get(word)! }));
    const corrected = asked.flatMap(({ word, used }) => (used ? [{ typed: word, used }] : []));
    const understood = asked.map(({ word, root }) => ({ word, root: root ?? null }));
    return { total: best.length, hits: await Promise.all(hits), corrected, understood };
  }

  private once<T>(name: string, read: (bytes: Uint8Array) => T): Promise<T> {
    let made = this.cache.get(name) as Promise<T> | undefined;
    if (!made) {
      made = this.load(name).then(unpack).then(read);
      this.cache.set(name, made);
      // Bağlantı koptuysa bir sonraki arama yeniden denesin.
      made.catch(() => this.cache.delete(name));
    }
    return made;
  }

  private meta(): Promise<Meta> {
    return this.once('dizin.gz', readMeta);
  }

  private page(name: string): Promise<Page> {
    return this.once(name, (bytes) => JSON.parse(new TextDecoder().decode(bytes)) as Page);
  }

  private chunk(meta: Meta, at: number): Promise<Chunk> {
    return this.once(meta.chunks[at]!.file, readChunk);
  }

  /** Terimin geçtiği sayfalar ve sayfadaki yerleri. */
  private async pagesOf({ words: list, open }: Term, meta: Meta, resolved: Map<string, Resolved>): Promise<Map<number, Places>> {
    const parts = await Promise.all(list.map(async (word) => {
      const found = await this.resolve(word, open, meta);
      resolved.set(word, found);
      const pages = new Map<number, Places>();
      for (const { entry, weight } of found.entries) {
        for (const { page, occurrences } of entry.pages) {
          let places = pages.get(page);
          if (!places) pages.set(page, (places = new Map()));
          for (const { at, heading } of occurrences) {
            const field = at < meta.titles[page]! ? TITLE : heading ? HEADING : 1;
            places.set(at, Math.max(places.get(at) ?? 0, field * weight));
          }
        }
      }
      return pages;
    }));
    const [first, ...rest] = parts;
    if (rest.length === 0) return first!;
    // Yan yana arama: her sözcük bir öncekinin hemen ardında.
    const together = new Map<number, Places>();
    for (const [page, places] of first!) {
      const kept: Places = new Map();
      for (const [at, weight] of places) {
        if (rest.every((pages, i) => pages.get(page)?.has(at + i + 1))) for (let i = 0; i < list.length; i++) kept.set(at + i, weight);
      }
      if (kept.size > 0) together.set(page, kept);
    }
    return together;
  }

  private async resolve(word: string, open: boolean, meta: Meta): Promise<Resolved> {
    if (meta.chunks.length === 0) return { entries: [] };
    const key = plain(word);
    const at = chunkOf(key, meta.chunks);
    const home = await this.chunk(meta, at);

    const same = await this.lookup(home, (form) => plain(form) === key, meta);
    if (same.length > 0) {
      const exact = same.filter(({ root, forms }) => root === word || forms.includes(word));
      // `on` yazan `ön` de arıyor olabilir, `ön` yazan `on` aramıyordur.
      const others = same.filter((entry) => !exact.includes(entry));
      if (exact.length === 0) return { entries: others.map((entry) => ({ entry, weight: 1 })), root: others[0]!.root };
      return { root: exact[0]!.root, entries: [...exact.map((entry) => ({ entry, weight: 1 })), ...(key === word ? others.map((entry) => ({ entry, weight: 0.4 })) : [])] };
    }

    const strict = candidates(word);
    // `turda` turdur, `turde` ise ancak harfsiz yazılmış `türde` olabilir. Uyuma uymayan ek en son denenir.
    const passes = key === word ? [strict.filter((candidate) => !irregular(candidate)), candidates(word, true), strict] : [strict];
    let roots: Entry[] = [];
    for (const [i, possible] of passes.entries()) if (roots.length === 0) roots = await this.byRoot(word, possible, i === 1, meta);
    if (roots.length > 0) return { entries: roots.map((entry) => ({ entry, weight: 1 })), root: roots[0]!.root };

    if (open && key.length > 1) {
      const last = Math.min(chunkOf(key + END, meta.chunks), at + PREFIX_CHUNKS - 1);
      const chunks = await Promise.all(Array.from({ length: last - at + 1 }, (_, i) => this.chunk(meta, at + i)));
      const started = await Promise.all(chunks.map((chunk) => this.lookup(chunk, (form) => plain(form).startsWith(key), meta)));
      const entries = [...new Set(started.flat())].map((entry) => ({ entry, weight: 0.7 }));
      if (entries.length > 0) return { entries };
    }
    return this.nearby(key, at, meta);
  }

  private async lookup(chunk: Chunk, test: (form: string) => boolean, meta: Meta): Promise<Entry[]> {
    const here = chunk.entries.filter(({ root, forms }) => test(root) || forms.some(test));
    const away = new Set(chunk.elsewhere.filter(({ form }) => test(form)).map(({ root }) => root));
    const fetched = await Promise.all([...away].map(async (root) => {
      const home = await this.chunk(meta, chunkOf(plain(root), meta.chunks));
      return home.entries.filter((entry) => entry.root === root);
    }));
    return [...new Set([...here, ...fetched.flat()])];
  }

  /**
   * Sitede bu çekimiyle geçmeyen sözcüğün dizinde bulunan en uzun kökü. Aynı sayıda ekle başka köke de varılıyorsa
   * ikisi birden döner: `rafta` hem raf hem Raft olabilir.
   */
  private async byRoot(word: string, candidates: Candidate[], typed: boolean, meta: Meta): Promise<Entry[]> {
    const possible = candidates
      .filter(({ stem }) => stem !== word && stem.length > 1)
      .sort((a, b) => Number(irregular(a)) - Number(irregular(b)) || b.stem.length - a.stem.length || a.suffixes - b.suffixes);
    const entries = new Set<Entry>();
    let first: Candidate | null = null;
    for (const candidate of possible) {
      if (first && ((irregular(candidate) && !irregular(first)) || candidate.suffixes > first.suffixes)) continue;
      const key = plain(candidate.stem);
      const chunk = await this.chunk(meta, chunkOf(key, meta.chunks));
      for (const entry of chunk.entries) {
        if (typed ? plain(entry.root) !== key : entry.root !== candidate.stem) continue;
        entries.add(entry);
        first ??= candidate;
      }
    }
    return [...entries];
  }

  /** Yazım hatası: komşu öbeklerdeki en yakın yazılış. Harf atlamak fazladan harf basmaktan sık olduğu için uzunlar önde. */
  private async nearby(key: string, at: number, meta: Meta): Promise<Resolved> {
    const limit = key.length < 4 ? 0 : key.length < 8 ? 1 : 2;
    if (limit === 0) return { entries: [] };
    const chunks = await Promise.all([at - 1, at, at + 1].filter((i) => i >= 0 && i < meta.chunks.length).map((i) => this.chunk(meta, i)));
    let best: { entry: Entry; form: string; away: number } | null = null;
    const better = (entry: Entry, form: string, away: number): boolean => {
      if (!best || away !== best.away) return !best || away < best.away;
      const longer = Number(form.length > key.length) - Number(best.form.length > key.length);
      return longer !== 0 ? longer > 0 : entry.pages.length > best.entry.pages.length;
    };
    for (const entry of chunks.flatMap(({ entries }) => entries)) {
      for (const form of [entry.root, ...entry.forms]) {
        const away = distance(key, plain(form), limit);
        if (away <= limit && better(entry, form, away)) best = { entry, form, away };
      }
    }
    return best ? { entries: [{ entry: best.entry, weight: 1 }], used: best.form, root: best.entry.root } : { entries: [] };
  }
}

/** Yumuşama olağan, öteki ses olayları seyrek. */
function irregular({ change }: Candidate): boolean {
  return change !== undefined && change !== 'yumuşama';
}

function nearest(a: Places, b: Places): number {
  let least = Infinity;
  const others = [...b.keys()].sort((x, y) => x - y);
  let i = 0;
  for (const at of [...a.keys()].sort((x, y) => x - y)) {
    while (i < others.length - 1 && others[i + 1]! <= at) i++;
    for (const other of [others[i]!, others[i + 1]]) if (other !== undefined && other !== at) least = Math.min(least, Math.abs(other - at));
  }
  return least;
}

/** Eşleşmelerin en sık ve en çeşitli olduğu yerden alıntı. */
function describe({ url, title, text, sections }: Page, places: Places[], titleLength: number): Omit<Hit, 'score' | 'page' | 'at'> {
  const body = placed(text).filter(({ at }) => at >= titleLength);
  const termsAt = new Map<number, number[]>();
  places.forEach((each, term) => {
    for (const at of each.keys()) termsAt.set(at, [...(termsAt.get(at) ?? []), term]);
  });
  let start = 0;
  let most = 0;
  body.forEach(({ at }, i) => {
    if (!termsAt.has(at)) return;
    const near = body.slice(i, i + EXCERPT).flatMap((word) => termsAt.get(word.at) ?? []);
    const worth = new Set(near).size * 10 + Math.min(near.length, 9);
    if (worth > most) [start, most] = [i, worth];
  });

  const section = most > 0 ? sections.findLast(([at]) => at <= body[start]!.at) : undefined;
  const excerpt: Hit['excerpt'] = [];
  const add = (piece: string, match: boolean): void => {
    if (piece === '') return;
    const last = excerpt.at(-1);
    if (last?.match === match) last.text += piece;
    else excerpt.push({ text: piece, match });
  };
  if (body.length > 0) {
    const opening = text.lastIndexOf('\n', body[start]!.start) + 1;
    let from = start;
    while (from > 0 && start - from < 6 && body[from - 1]!.start >= opening) from--;
    const to = Math.min(from + EXCERPT, body.length);
    let cursor = body[from]!.start;
    if (cursor > opening) add('… ', false);
    for (const { start: begin, end, at } of body.slice(from, to)) {
      add(text.slice(cursor, begin).replaceAll('\n', ' … '), false);
      add(text.slice(begin, end), termsAt.has(at));
      cursor = end;
    }
    add(to < body.length ? ' …' : text.slice(cursor), false);
  }
  return { url: section ? `${url}#${encodeURIComponent(section[1])}` : url, title, section: section?.[2] ?? null, excerpt };
}

/** Bazı sunucular `.gz` dosyasını kendiliğinden açıp gönderir. */
async function unpack(bytes: Uint8Array): Promise<Uint8Array> {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
