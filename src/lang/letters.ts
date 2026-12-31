const LOWER: Record<string, string> = { I: 'ı', İ: 'i', â: 'a', Â: 'a', î: 'i', Î: 'i', û: 'u', Û: 'u' };
const PLAIN: Record<string, string> = { ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' };

/** Türkçe küçük harf. Şapkalar düşer: kâğıt ile kağıt aynı sayılır. */
export function lower(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[IİâÂîÎûÛ]/g, (letter) => LOWER[letter]!)
    .toLowerCase();
}

/** Türkçe klavyesi olmayanın yazdığı hâl: öğrenci → ogrenci. Küçük harfli metin bekler. */
export function plain(text: string): string {
  return text.replace(/[ığüşöç]/g, (letter) => PLAIN[letter]!);
}

export interface Word {
  /** Küçük harfli, kesme işaretinden sonrası atılmış. */
  text: string;
  /** Kesme işaretiyle ayrılmış ek varsa gövde kesindir: `Ankara'da`. */
  exact: boolean;
  /** Metindeki yeri, ekiyle birlikte. */
  start: number;
  end: number;
}

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu;

export function words(text: string): Word[] {
  const found: Word[] = [];
  for (const match of text.matchAll(WORD)) {
    const [whole] = match;
    const cut = whole.search(/['’]/);
    const stem = cut < 0 ? whole : whole.slice(0, cut);
    found.push({ text: lower(stem), exact: cut >= 0, start: match.index, end: match.index + whole.length });
  }
  return found;
}
