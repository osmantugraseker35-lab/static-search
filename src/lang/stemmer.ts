import { IRREGULAR, ROOTS } from './roots.ts';
import { type Candidate, candidates } from './suffixes.ts';

/** Bu kadar değişik çekimi görülen gövde, sözlükte olmasa da sözcük sayılır. */
const ENOUGH_FORMS = 3;

function known({ stem, kind, change }: Candidate): boolean {
  const root = ROOTS.get(stem);
  if (!root || !(kind === 'ad' ? root.noun : root.verb)) return false;
  if (change === 'uyumsuzluk') return root.fronted;
  if (change === 'düşme') return root.drops;
  if (change === 'ikizleşme') return root.doubles;
  return true;
}

/** `-lar` ile biten hâli çoğul addan çok eylem olarak geçenler: başlar, toplar. */
const MOSTLY_VERB = new Set('anla atla bağla başla hazırla kapla sağla sakla topla'.split(' '));

/** sorgular: sorgu-lar, sorgula-r değil. */
function isPlural(noun: Candidate, verb: Candidate): boolean {
  return noun.kind === 'ad' && verb.kind === 'eylem' && /^l[ae]?$/.test(verb.stem.slice(noun.stem.length)) && verb.stem.startsWith(noun.stem) && !MOSTLY_VERB.has(verb.stem);
}

/** Uzun gövde yeğlenir, ama bir harf için seyrek bir ek varsayılmaz. */
const fit = ({ stem, suffixes }: Candidate): number => stem.length - 0.6 * suffixes;

function better(a: Candidate | undefined, b: Candidate): Candidate {
  if (!a || isPlural(b, a)) return b;
  return isPlural(a, b) || fit(a) >= fit(b) ? a : b;
}

const syllables = (text: string): number => text.match(/[aıoueiöü]/g)?.length ?? 0;

/**
 * Bir metin topluluğundaki her sözcüğün kökünü seçer. Önce sözlüğe bakar. Sözlükte olmayanı metnin kendisinden
 * öğrenir: `Raft'ın` yazılmışsa ya da `düğmecik`, `düğmecikte`, `düğmecikler` geçiyorsa gövde bellidir.
 */
export function findRoots(words: Iterable<{ text: string; exact: boolean }>): Map<string, string> {
  const exact = new Set<string>();
  const vocabulary = new Set<string>();
  for (const word of words) {
    vocabulary.add(word.text);
    if (word.exact) exact.add(word.text);
  }

  const roots = new Map<string, string>();
  const unknown = new Map<string, Candidate[]>();
  const support = new Map<string, number>();
  for (const word of vocabulary) {
    const irregular = IRREGULAR.get(word);
    if (irregular || exact.has(word) || ROOTS.get(word)?.noun || /\d/.test(word)) {
      roots.set(word, irregular ?? word);
      continue;
    }
    const all = candidates(word);
    const best = all.filter(known).reduce<Candidate | undefined>(better, undefined);
    if (best) {
      roots.set(word, best.stem);
      continue;
    }
    const likely = all.filter(({ stem, change }) => stem.length > 2 && (!change || change === 'yumuşama'));
    unknown.set(word, likely);
    for (const { stem } of likely) support.set(stem, (support.get(stem) ?? 0) + 1);
  }

  const weight = (stem: string): number => support.get(stem)! + (vocabulary.has(stem) ? 0.5 : 0) + (exact.has(stem) ? 10 : 0);
  for (const [word, all] of unknown) {
    let best = word;
    for (const { stem, kind, change } of all) {
      if (stem === word || (kind === 'eylem' && !vocabulary.has(stem) && support.get(stem)! < ENOUGH_FORMS)) continue;
      const seen = exact.has(stem) || (vocabulary.has(stem) && !change) || support.get(stem)! >= ENOUGH_FORMS;
      if (seen && (weight(stem) > weight(best) || (best !== word && weight(stem) === weight(best) && stem.length > best.length))) best = stem;
    }
    if (best === word) {
      // Metinde başka izi yok. Uzun bir ek dizisi yine de rastlantı olamaz.
      for (const { stem, kind } of all) {
        const cut = word.length - stem.length;
        if (cut >= (kind === 'ad' ? 3 : 4) && syllables(stem) > 1 && stem.length < best.length) best = stem;
      }
    }
    roots.set(word, best);
  }
  // Kök diye seçilen sözcüğün de kökü bulunmuş olabilir.
  for (const [word, root] of roots) roots.set(word, roots.get(root) ?? root);
  return roots;
}
