import { words } from '../lang/letters.ts';

export interface Term {
  /** Birden çoksa yan yana geçmeli. */
  words: string[];
  excluded: boolean;
  /** Yazımı sürüyor olabilir, devamı da eşleşir. */
  open: boolean;
}

/** Başka sözcük varken aramaya katılmayanlar. */
const COMMON = new Set('ve veya ya ile için de da ki mi mı mu mü bir bu şu o gibi ama çok daha en'.split(' '));

/** `"yan yana" sözcük -istenmeyen` */
export function parseQuery(query: string): Term[] {
  const terms: Term[] = [];
  for (const match of query.matchAll(/(-?)(?:"([^"]*)("|$)|([^\s"]+))/g)) {
    const [whole, minus, quoted, , bare] = match;
    const found = words(quoted ?? bare ?? '').map(({ text }) => text);
    if (found.length === 0) continue;
    const excluded = minus === '-';
    const last = match.index + whole.length === query.length;
    if (quoted !== undefined) terms.push({ words: found, excluded, open: false });
    else found.forEach((word, i) => terms.push({ words: [word], excluded, open: last && !excluded && i === found.length - 1 }));
  }
  const rare = terms.filter((term) => term.words.length > 1 || !COMMON.has(term.words[0]!));
  return rare.some(({ excluded }) => !excluded) ? rare : terms;
}
