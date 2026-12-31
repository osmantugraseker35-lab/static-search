import { type DefaultTreeAdapterTypes, parse } from 'parse5';

type Node = DefaultTreeAdapterTypes.ChildNode;
type Element = DefaultTreeAdapterTypes.Element;

export interface Section {
  id: string | null;
  /** Başlıksız giriş metninde boş. */
  heading: string;
  text: string;
}

export interface Extracted {
  title: string;
  turkish: boolean;
  sections: Section[];
}

const SKIP = new Set('script style noscript template svg canvas iframe object nav header footer aside form button select textarea dialog menu'.split(' '));
/** Metni çevresindekine yapışık olanlar. Kalan her etiket sözcükleri ayırır. */
const INLINE = new Set('a abbr b bdi bdo cite code data del dfn em font i ins kbd mark q s samp small span strong sub sup time tt u var wbr'.split(' '));

const isElement = (node: Node): node is Element => 'tagName' in node;
const attribute = (element: Element, name: string): string | undefined => element.attrs.find((each) => each.name === name)?.value;

function* walk(nodes: Node[]): Generator<Element> {
  for (const node of nodes) {
    if (!isElement(node)) continue;
    yield node;
    yield* walk(node.childNodes);
  }
}

/** `etiket`, `#kimlik` ya da `.sınıf`. */
function matcher(selector: string): (element: Element) => boolean {
  if (selector.startsWith('#')) return (element) => attribute(element, 'id') === selector.slice(1);
  if (selector.startsWith('.')) return (element) => (attribute(element, 'class') ?? '').split(/\s+/).includes(selector.slice(1));
  return (element) => element.tagName === selector;
}

function hidden(element: Element): boolean {
  return attribute(element, 'hidden') !== undefined || attribute(element, 'aria-hidden') === 'true' || attribute(element, 'data-arama') === 'yok';
}

const tidy = (text: string): string => text.replace(/\s+/g, ' ').trim();

function textOf(nodes: Node[]): string {
  let text = '';
  for (const node of nodes) {
    if ('value' in node) text += node.value;
    else if (isElement(node) && !SKIP.has(node.tagName) && !hidden(node)) text += INLINE.has(node.tagName) ? textOf(node.childNodes) : ` ${textOf(node.childNodes)} `;
  }
  return text;
}

/** Sayfanın aranacak metni. Dizine girmemesi istenmişse `null`. */
export function extract(html: string, selector?: string): Extracted | null {
  const all = [...walk(parse(html).childNodes)];
  const first = (test: (element: Element) => boolean): Element | undefined => all.find(test);
  const robots = first((element) => element.tagName === 'meta' && attribute(element, 'name')?.toLowerCase() === 'robots');
  if (robots && /noindex|none/i.test(attribute(robots, 'content') ?? '')) return null;

  const content = selector
    ? all.filter(matcher(selector))
    : [first((element) => attribute(element, 'data-arama') === 'içerik') ?? first(matcher('main')) ?? first(matcher('article')) ?? first(matcher('body'))!];
  if (content.length === 0) return null;

  const sections: Section[] = [{ id: null, heading: '', text: '' }];
  let title = '';
  const read = (nodes: Node[]): void => {
    for (const node of nodes) {
      const section = sections.at(-1)!;
      if ('value' in node) {
        section.text += node.value;
      } else if (isElement(node) && !SKIP.has(node.tagName) && !hidden(node)) {
        if (/^h[1-6]$/.test(node.tagName)) {
          const heading = tidy(textOf(node.childNodes)).replace(/^[#¶]\s*|\s*[#¶]$/g, '');
          if (node.tagName === 'h1' && title === '') title = heading;
          else sections.push({ id: attribute(node, 'id') ?? null, heading, text: '' });
          continue;
        }
        const apart = INLINE.has(node.tagName) ? '' : ' ';
        section.text += apart;
        read(node.childNodes);
        sections.at(-1)!.text += apart;
      }
    }
  };
  for (const element of content) read(element.childNodes);
  for (const section of sections) section.text = tidy(section.text);

  const head = first(matcher('title'));
  const language = attribute(first(matcher('html'))!, 'lang') ?? 'tr';
  return {
    title: title || (head ? tidy(textOf(head.childNodes)) : ''),
    turkish: /^tr\b/i.test(language),
    sections: sections.filter(({ heading, text }) => heading !== '' || text !== ''),
  };
}
