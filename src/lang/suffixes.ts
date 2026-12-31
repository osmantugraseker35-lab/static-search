import { plain } from './letters.ts';

/**
 * Çekim eklerini sondan başa söker. Ekler ve sıraları aşağıdaki tabloda; ünlü uyumu, sertleşme, yumuşama ve
 * kaynaştırma harfleri denetlendiği için ek gibi görünen her son hece sökülmez.
 *
 * Yazımda A: a/e, I: ı/i/u/ü, D: d/t, C: c/ç. Baştaki parantez kaynaştırmadır: `(y)` ünlüden sonra gelir,
 * `(I)` ünsüzden sonra.
 */
export interface Candidate {
  stem: string;
  kind: 'ad' | 'eylem';
  /** Sökülen ek sayısı. İkinci kişi iyeliği (`kayan`: kaya-n) bilgi metninde seyrektir, üç sayılır. */
  suffixes: number;
  /** Sökülen ekler, sözcükteki yazılışlarıyla ve sırasıyla. */
  parts: string[];
  /** Gövde ancak bu ses olayıyla çıkıyorsa. Başka yerden doğrulanmadan güvenilmez. */
  change?: Change;
}

export type Change =
  /** kitabı → kitap */
  | 'yumuşama'
  /** şehri → şehir */
  | 'düşme'
  /** hakkı → hak */
  | 'ikizleşme'
  /** saati → saat */
  | 'uyumsuzluk'
  /** Türkçede söz sonunda bulunmayan ünsüz çifti */
  | 'çift';

export type State =
  | 'ad' | 'taban' | 'çoğul' | 'iyelik' | 'iyelik3' | 'durum' | 'ki'
  | 'eylem' | 'çatı' | 'olumlu' | 'olumsuz' | 'kip' | 'zaman' | 'zamanlar' | 'mastar'
  | 'kişiK' | 'kişiZ' | 'son';

const PERSON_K = ['m', 'n', 'k', 'nIz', 'lAr', ''];
const PERSON_Z = ['Im', 'sIn', 'Iz', 'sInIz', 'lAr', ''];

export const GRAMMAR: [from: State, to: State, suffixes: string[]][] = [
  ['ad', 'taban', ['']],
  ['taban', 'çoğul', ['lAr', '']],
  ['çoğul', 'iyelik', ['(I)m', '(I)n', '(I)mIz', '(I)nIz', '']],
  ['çoğul', 'iyelik3', ['(s)I']],
  ['iyelik', 'durum', ['(y)I', '(y)A', 'DA', 'DAn', '(n)In', '(y)lA', 'CA', '']],
  ['iyelik3', 'durum', ['nI', 'nA', 'nDA', 'nDAn', 'nIn', '(y)lA', 'ncA', '']],
  ['iyelik', 'ki', ['DAki', '(n)Inki']],
  ['iyelik3', 'ki', ['nDAki', 'nInki']],
  ['ki', 'durum', ['nI', 'nA', 'ndA', 'ndAn', 'nIn', 'ylA', '']],
  ['ki', 'çoğul', ['lAr']],
  ['durum', 'kişiK', ['(y)DI', '(y)sA']],
  ['durum', 'kişiZ', ['(y)mIş']],
  ['durum', 'son', ['(y)Im', 'sIn', '(y)Iz', 'sInIz', 'lAr', 'DIr', 'DIrlAr', '(y)ken', '']],

  ['eylem', 'çatı', ['', '(n)', '(l)In', '(~)Il']],
  ['çatı', 'olumlu', ['', '(y)Abil']],
  ['çatı', 'olumsuz', ['mA', '(y)AmA']],
  ['olumlu', 'kip', ['']],
  ['olumsuz', 'kip', ['']],
  ['olumlu', 'zaman', ['(r)', 'Ar', 'Ir']],
  ['olumsuz', 'zaman', ['z']],
  ['olumsuz', 'son', ['m', 'yIz']],
  ['olumlu', 'son', ['mAdAn']],
  ['kip', 'kişiK', ['DI', 'sA']],
  ['kip', 'zaman', ['mIş', 'yor', '(y)AcAk', 'mAlI', 'mAktA']],
  ['kip', 'mastar', ['mAk']],
  ['mastar', 'son', ['', 'lA', 'tA', 'tAn', 'tIr']],
  ['kip', 'taban', ['mA', '(y)Iş', 'DIk', '(y)AcAk', '(y)An', 'mIş']],
  ['kip', 'son', ['', 'sIn', 'sInlAr', '(y)In', '(y)InIz', '(y)AyIm', '(y)AlIm', '(y)Ip', '(y)ArAk', '(y)IncA', 'DIkçA', '(y)AlI']],
  ['zaman', 'zamanlar', ['lAr', '']],
  ['zaman', 'kişiZ', ['']],
  ['zamanlar', 'kişiK', ['(y)DI', '(y)sA']],
  ['zamanlar', 'kişiZ', ['(y)mIş']],
  ['zamanlar', 'son', ['(y)ken', 'DIr', 'cAsInA']],
  ['kişiK', 'son', PERSON_K],
  ['kişiZ', 'son', [...PERSON_Z, 'DIr', 'tIr']],
];

/** Türkçe sözcüğün sonunda bulunabilen ünsüz çiftleri. */
const PAIRS = new Set('lç lk lp lt lf lm ls nç nk nt ns nz nd rç rk rp rs rt rf rm rn rh rz rj rg rb rd st sk sm sp şk şt ft ks kt ht pt vk vm yt ym yk yf ts tz ps kl'.split(' '));
const VOWELS = 'aıoueiöü';
const HARD = 'fstkçşhp';
/** Son ünlüden sonra gelebilecek dar ünlü. */
const NARROW: Record<string, string> = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' };
const FRONTED: Record<string, string> = { a: 'e', ı: 'i', o: 'ö', u: 'ü' };

export const isVowel = (letter: string | undefined): boolean => letter !== undefined && VOWELS.includes(letter);
const isBack = (vowel: string): boolean => 'aıou'.includes(vowel);
const wide = (vowel: string): string => (isBack(vowel) ? 'a' : 'e');

export function lastVowel(text: string): string | undefined {
  for (let i = text.length - 1; i >= 0; i--) if (isVowel(text[i])) return text[i];
  return undefined;
}

/** `left` gövdesine eklenen ekin yazılışı; bu gövdeye gelemiyorsa `null`. `vowel` uyulacak ünlüdür. */
export function spell(suffix: string, left: string, vowel = lastVowel(left)): string | null {
  if (vowel === undefined) return null;
  const last = left.at(-1)!;
  const buffer = /^\((.)\)/.exec(suffix)?.[1];
  let rest = buffer ? suffix.slice(3) : suffix;
  if (buffer === 'l') {
    if (last !== 'l') return null;
  } else if (buffer === '~') {
    if (last === 'l' || isVowel(last)) return null;
  } else if (buffer === 'I') {
    if (!isVowel(last)) rest = `I${rest}`;
  } else if (buffer !== undefined) {
    if (isVowel(last)) rest = buffer + rest;
    else if (rest === '' || buffer === 'r') return null;
  } else if ((/^[AI]/.test(rest) && isVowel(last)) || (/^(.|nIz)$/.test(rest) && !isVowel(last) && rest !== 'k')) {
    return null;
  }
  let out = '';
  let previous = last;
  for (const letter of rest) {
    let next = letter;
    if (letter === 'A') next = wide(vowel);
    else if (letter === 'I') next = NARROW[vowel]!;
    else if (letter === 'D') next = HARD.includes(previous) ? 't' : 'd';
    else if (letter === 'C') next = HARD.includes(previous) ? 'ç' : 'c';
    if (isVowel(next)) vowel = next;
    out += next;
    previous = next;
  }
  return out;
}

interface Ending {
  from: State;
  suffix: string;
  /** Aynı ekin bütün yazılışları. */
  forms: string[];
  /** Türkçe harfler olmadan. */
  typedForms: string[];
}

function formsOf(suffix: string): string[] {
  const forms = new Set<string>();
  for (const vowel of VOWELS) for (const last of ['', 'k', 'l', 'm']) {
    const form = spell(suffix, `${vowel}${last}`);
    if (form) forms.add(form);
  }
  return [...forms];
}

/** Hangi duruma hangi ekle, nereden gelinir. */
const ENDINGS = new Map<State, Ending[]>();
for (const [from, to, suffixes] of GRAMMAR) {
  const list = ENDINGS.get(to) ?? [];
  ENDINGS.set(to, list);
  for (const suffix of suffixes) {
    const forms = suffix === '' || suffix === 'yor' ? [suffix] : formsOf(suffix);
    list.push({ from, suffix, forms, typedForms: [...new Set(forms.map(plain))] });
  }
}

/** Ünlüyle başlayan ekten önce yumuşamış ya da ünlüsü düşmüş gövdenin yalın hâlleri. */
function hardened(stem: string): [stem: string, change: Change][] {
  const body = stem.slice(0, -1);
  const last = stem.at(-1)!;
  const forms: [string, Change][] = [];
  const hard = { b: 'p', c: 'ç', d: 't', ğ: 'kg', g: 'k' }[last] ?? '';
  for (const letter of hard) forms.push([body + letter, 'yumuşama']);
  if (!isVowel(last) && !isVowel(body.at(-1))) {
    if (body.endsWith(last)) forms.push([body, 'ikizleşme']);
    const vowel = lastVowel(body);
    // kaydı → kayıt gibi iki olay birlikte de olabilir
    if (vowel && body.at(-1) !== last) for (const narrow of new Set([NARROW[vowel]!, 'ı', 'i'])) for (const end of last + hard) forms.push([body + narrow + end, 'düşme']);
  }
  return forms;
}

/** Türkçe harfleri olmadan yazılmış gövdenin son ünlüsü ne olabilirdi? */
const TYPED: Record<string, string> = { i: 'iı', o: 'oö', u: 'uü' };

/**
 * Sözcüğün olası bütün gövdeleri. Kendisi her zaman aralarındadır. `typed` ise sözcük Türkçe harfler olmadan
 * yazılmıştır (`agaclarin`): uyum ve sertleşme buna göre gevşetilir, gövdeler de öyle döner.
 */
export function candidates(word: string, typed = false): Candidate[] {
  const found = new Map<string, Candidate>();
  const add = (stem: string, kind: Candidate['kind'], suffixes: number, parts: string[], change?: Change): void => {
    if (lastVowel(stem) === undefined || stem.length < 2) return;
    if (suffixes > 0 && !isVowel(stem.at(-1)) && !isVowel(stem.at(-2)) && !PAIRS.has(stem.slice(-2))) change ??= 'çift';
    const known = found.get(`${stem} ${kind}`);
    if (known && (!known.change === !change ? known.suffixes <= suffixes : change)) return;
    found.set(`${stem} ${kind}`, { stem, kind, suffixes, parts, ...(change ? { change } : {}) });
  };

  const seen = new Set<string>();
  /** `softens`: sökülen ek ünlüyle başlıyordu. `odd`: ek gövdeye uymuyordu, bundan sonra ek sökülemez. */
  const strip = (left: string, state: State, count: number, softens: boolean, odd: boolean, parts: string[]): void => {
    const mark = `${left} ${state} ${softens} ${odd}`;
    if (seen.has(mark)) return;
    seen.add(mark);
    if (state === 'ad' || state === 'eylem') {
      add(left, state, count, parts, odd ? 'uyumsuzluk' : undefined);
      if (softens) for (const [stem, change] of hardened(left)) if (state === 'ad' || (change === 'yumuşama' && stem.endsWith('t'))) add(stem, state, count, parts, change);
      return;
    }
    for (const { from, suffix, forms, typedForms } of ENDINGS.get(state)!) {
      if (suffix === '') {
        strip(left, from, count, softens, odd, parts);
        continue;
      }
      if (odd) continue;
      if (suffix === 'yor') {
        if (left.endsWith('yor')) for (const base of beforeYor(left.slice(0, -3), typed)) strip(base, from, count + 1, !isVowel(base.at(-1)), false, ['yor', ...parts]);
        continue;
      }
      const cost = suffix === '(I)n' || suffix === '(I)nIz' ? 3 : 1;
      for (const form of typed ? typedForms : forms) {
        if (left.length <= form.length || !left.endsWith(form)) continue;
        const rest = left.slice(0, -form.length);
        const vowelFirst = isVowel(form[0]);
        const vowel = lastVowel(rest);
        if (typed) {
          if (vowel && realVowels(vowel).some((real) => soundsLike(suffix, rest, real, form))) {
            strip(rest, from, count + cost, vowelFirst, false, [form, ...parts]);
            if (vowelFirst && rest.endsWith('g')) strip(`${rest.slice(0, -1)}k`, from, count + cost, false, false, [form, ...parts]);
          }
          continue;
        }
        if (spell(suffix, rest) === form) strip(rest, from, count + cost, vowelFirst, false, [form, ...parts]);
        // saat → saati, kontrol → kontrolü
        else if (vowel && FRONTED[vowel] && spell(suffix, rest, FRONTED[vowel]) === form) strip(rest, from, count + cost, vowelFirst, true, [form, ...parts]);
        if (vowelFirst && rest.endsWith('ğ')) {
          const hard = `${rest.slice(0, -1)}k`;
          if (spell(suffix, hard) === form) strip(hard, from, count + cost, false, false, [form, ...parts]);
        }
      }
    }
  };
  add(word, 'ad', 0, []);
  strip(word, 'son', 0, false, false, []);
  return [...found.values()];
}

function soundsLike(suffix: string, rest: string, vowel: string, form: string): boolean {
  const spelled = spell(suffix, rest, vowel);
  // Sondaki c aslında ç olabilir: agac-ta
  return spelled !== null && (plain(spelled) === plain(form) || (rest.endsWith('c') && plain(spelled).replace(/^d/, 't') === plain(form)));
}

/** `-yor` önündeki geniş ünlü daralır: bekle → bekliyor, topla → topluyor, de → diyor. */
function beforeYor(left: string, typed: boolean): string[] {
  const narrow = left.at(-1)!;
  if (!'ıiuü'.includes(narrow)) return [];
  const body = left.slice(0, -1);
  const vowel = lastVowel(body);
  if (vowel === undefined) return [`${body}e`];
  const fitting = typed ? realVowels(vowel).filter((real) => plain(NARROW[real]!) === narrow) : NARROW[vowel] === narrow ? [vowel] : [];
  if (fitting.length === 0 || isVowel(body.at(-1))) return [left];
  return [left, body, ...new Set(fitting.map((real) => body + wide(real)))];
}

/** Harfsiz yazılmış ünlünün aslında ne olabileceği: `o` için o ve ö. */
function realVowels(vowel: string): string[] {
  return [...(TYPED[vowel] ?? vowel)];
}

export interface Split {
  /** Sözcüğün ekten önceki kısmı, yazıldığı gibi: `kitabı` için `kitab`. */
  body: string;
  parts: string[];
}

/** Sözcüğü bilinen köküne göre parçalar. Kök bu sözcükten çıkmıyorsa `null`. */
export function split(word: string, root: string): Split | null {
  const typed = plain(word) === word;
  const found = [...candidates(word), ...(typed ? candidates(word, true) : [])]
    .filter(({ stem }) => stem === root || (typed && plain(stem) === plain(root)))
    .sort((a, b) => a.suffixes - b.suffixes)[0];
  if (!found) return null;
  // Ekler sökülürken sertleştirilmiş olabilir (`tüğ` yerine `tük`), harfler sözcükten alınır.
  let at = word.length - found.parts.join('').length;
  return { body: word.slice(0, at), parts: found.parts.map(({ length }) => word.slice(at, (at += length))) };
}
