import { type Word, words } from './lang/letters.ts';

/**
 * Dizin dosyaları. `dizin.bin` sayfa uzunluklarını ve sözcük öbeklerinin sınırlarını tutar, her arama yalnızca
 * gereken öbekleri indirir. Her dosya gzip ile sıkıştırılır; adlar içerikten türediği için sonsuza dek saklanabilir.
 */
export const VERSION = 1;

export interface Meta {
  /** Sayfa başına sözcük sayısı. */
  lengths: number[];
  /** Sayfa adındaki sözcük sayısı; metnin ilk satırı odur. */
  titles: number[];
  /** Sayfa metninin dosya adı. */
  pages: string[];
  /** Öbeğin ilk anahtarı ve dosya adı, sıralı. */
  chunks: { first: string; file: string }[];
}

export interface Occurrence {
  /** Sayfadaki yeri, `placed` ile bulunur. */
  at: number;
  heading: boolean;
}

export interface Entry {
  root: string;
  /** Sayfalarda bu kökle geçen yazılışlar. */
  forms: string[];
  pages: { page: number; occurrences: Occurrence[] }[];
}

export interface Chunk {
  entries: Entry[];
  /** Kökü başka öbekte olan yazılışlar: bana → ben. */
  elsewhere: { form: string; root: string }[];
}

export interface Page {
  url: string;
  title: string;
  /** Başlık dâhil bütün metin. Sözcük sırası `Occurrence.at` ile aynıdır. */
  text: string;
  /** Kimliği olan başlıklar: yerleri, `#` bağlantısı, yazısı. */
  sections: [at: number, id: string, heading: string][];
}

class Writer {
  private bytes = new Uint8Array(1024);
  private size = 0;

  private room(count: number): void {
    if (this.size + count <= this.bytes.length) return;
    const larger = new Uint8Array(Math.max(this.bytes.length * 2, this.size + count));
    larger.set(this.bytes);
    this.bytes = larger;
  }

  /** Yedişer bitlik parçalarla, küçük sayı az yer tutar. */
  number(value: number): void {
    this.room(5);
    while (value > 127) {
      this.bytes[this.size++] = (value & 127) | 128;
      value >>>= 7;
    }
    this.bytes[this.size++] = value;
  }

  text(value: string): void {
    const encoded = new TextEncoder().encode(value);
    this.number(encoded.length);
    this.room(encoded.length);
    this.bytes.set(encoded, this.size);
    this.size += encoded.length;
  }

  finish(): Uint8Array {
    return this.bytes.slice(0, this.size);
  }
}

class Reader {
  private readonly bytes: Uint8Array;
  private at = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  number(): number {
    let value = 0;
    for (let shift = 0; ; shift += 7) {
      const byte = this.bytes[this.at++];
      if (byte === undefined) throw new RangeError('dizin dosyası yarım');
      value |= (byte & 127) << shift;
      if (byte < 128) return value >>> 0;
    }
  }

  text(): string {
    const length = this.number();
    if (this.at + length > this.bytes.length) throw new RangeError('dizin dosyası yarım');
    return decoder.decode(this.bytes.subarray(this.at, (this.at += length)));
  }

  list<T>(read: () => T): T[] {
    return Array.from({ length: this.number() }, read);
  }
}

const decoder = new TextDecoder();

export function writeMeta({ lengths, titles, pages, chunks }: Meta): Uint8Array {
  const out = new Writer();
  out.number(VERSION);
  out.number(pages.length);
  pages.forEach((page, i) => {
    out.number(lengths[i]!);
    out.number(titles[i]!);
    out.text(page);
  });
  out.number(chunks.length);
  for (const { first, file } of chunks) {
    out.text(first);
    out.text(file);
  }
  return out.finish();
}

export function readMeta(bytes: Uint8Array): Meta {
  const input = new Reader(bytes);
  const version = input.number();
  if (version !== VERSION) throw new Error(`dizin sürümü ${version}, beklenen ${VERSION}`);
  const meta: Meta = { lengths: [], titles: [], pages: [], chunks: [] };
  input.list(() => {
    meta.lengths.push(input.number());
    meta.titles.push(input.number());
    meta.pages.push(input.text());
  });
  meta.chunks = input.list(() => ({ first: input.text(), file: input.text() }));
  return meta;
}

/**
 * Metnin sözcükleri ve yerleri. Her satır başında bir sayı atlanır, böylece başlığın son sözcüğü ile metnin ilk
 * sözcüğü tırnaklı aramada yan yana sayılmaz.
 */
export function placed(text: string): (Word & { at: number })[] {
  let line = 0;
  let cursor = 0;
  return words(text).map((word, i) => {
    for (; cursor < word.start; cursor++) if (text[cursor] === '\n') line++;
    return { ...word, at: i + line };
  });
}

/** Yazılışların çoğu köküyle başlar; ortak harfler yinelenmez. */
function shared(a: string, b: string): number {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}

export function writeChunk({ entries, elsewhere }: Chunk): Uint8Array {
  const out = new Writer();
  out.number(entries.length);
  for (const { root, forms, pages } of entries) {
    out.text(root);
    out.number(forms.length);
    for (const form of forms) {
      const same = shared(form, root);
      out.number(same);
      out.text(form.slice(same));
    }
    out.number(pages.length);
    let lastPage = 0;
    for (const { page, occurrences } of pages) {
      out.number(page - lastPage);
      lastPage = page;
      out.number(occurrences.length);
      let lastAt = 0;
      for (const { at, heading } of occurrences) {
        out.number((at - lastAt) * 2 + Number(heading));
        lastAt = at;
      }
    }
  }
  out.number(elsewhere.length);
  for (const { form, root } of elsewhere) {
    out.text(form);
    out.text(root);
  }
  return out.finish();
}

export function readChunk(bytes: Uint8Array): Chunk {
  const input = new Reader(bytes);
  const entries = input.list((): Entry => {
    const root = input.text();
    const forms = input.list(() => root.slice(0, input.number()) + input.text());
    let page = 0;
    const pages = input.list(() => {
      page += input.number();
      let at = 0;
      const occurrences = input.list(() => {
        const packed = input.number();
        at += packed >>> 1;
        return { at, heading: (packed & 1) === 1 };
      });
      return { page, occurrences };
    });
    return { root, forms, pages };
  });
  return { entries, elsewhere: input.list(() => ({ form: input.text(), root: input.text() })) };
}

/** Anahtarın bulunabileceği öbek. */
export function chunkOf(key: string, chunks: readonly { first: string }[]): number {
  let [low, high] = [0, chunks.length - 1];
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (chunks[middle]!.first <= key) low = middle;
    else high = middle - 1;
  }
  return low;
}
