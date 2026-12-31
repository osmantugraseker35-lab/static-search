const uiEnglish = typeof document !== 'undefined' && document.documentElement.lang === 'en';
import { split } from '../src/lang/suffixes.ts';
import type { Results } from '../src/search/searcher.ts';
import type { SearchBox } from '../src/ui/element.ts';
import { ownFiles } from './kendi.ts';

const box = document.querySelector<SearchBox>('arabul-kutusu')!;
const slips = document.querySelector<HTMLElement>('#fisler')!;
const tries = document.querySelector<HTMLElement>('#denemeler')!;

function piece(className: string, text: string): HTMLElement {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}

/** Denemeler proje yazılarına göre, kendi dosyalarında aranırken gizli. */
let own = false;

/** Okuldaki fişler gibi: sözcük eklerinden kesilir, kök altına yazılır. */
function slip({ word, root }: Results['understood'][number]): HTMLElement {
  const strip = document.createElement('p');
  strip.className = 'fis';
  const parts = root === null ? null : split(word, root);
  strip.append(piece('govde', parts?.body ?? word), ...(parts?.parts ?? []).map((part) => piece('ek', part)));
  if (root !== null && root !== (parts?.body ?? word)) strip.append(piece('kok', (uiEnglish ? `Root: ${root}` : `kök: ${root}`)));
  return strip;
}

box.addEventListener('arabul-sonuc', (event) => {
  const { query, results } = (event as CustomEvent<{ query: string; results: Results }>).detail;
  const empty = query.trim() === '';
  tries.hidden = !empty || own;
  slips.hidden = empty || results.understood.length === 0;
  slips.replaceChildren(...results.understood.map(slip));
});

void customElements.whenDefined('arabul-kutusu').then(() => ownFiles(box, (value) => {
  own = value;
  document.querySelector<HTMLElement>('#nerede')!.hidden = own;
  tries.hidden = own || !slips.hidden;
}));

for (const button of tries.querySelectorAll('button')) button.addEventListener('click', () => box.ask(button.textContent!));
