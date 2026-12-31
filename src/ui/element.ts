const uiEnglish = typeof document !== 'undefined' && document.documentElement.lang === 'en';
import { type Hit, type Results, Searcher } from '../search/searcher.ts';
import { split } from '../lang/suffixes.ts';
import { STYLE } from './style.ts';

const PAGE = 8;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, properties: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

/** Sitenin dizini yerine aranacak başka bir yer. */
export interface Place {
  load: (name: string) => Promise<Uint8Array>;
  /** Sonuca tıklanınca. */
  open: (hit: Hit) => void;
  /** Sonuç sayısının yanına yazılır: “3 dosyada bulundu”. */
  where: string;
}

/**
 * `<arabul-kutusu>`: düğmeye ya da `/` tuşuna basınca açılan arama penceresi.
 * İçine konan öğeler kutu ile sonuçların arasında görünür. `sayfada` niteliği verilirse pencere yerine bulunduğu yerde durur ve aramayı adresteki `?ara=` ile paylaşır.
 */
export class SearchBox extends HTMLElement {
  private searcher!: Searcher;
  private root!: string;
  private readonly input = make('input', { type: 'search', autocomplete: 'off', spellcheck: false, enterKeyHint: 'search', id: 'sorgu' });
  private readonly status = make('p', { className: 'durum' });
  private readonly list = make('ol');
  private readonly more = make('button', { type: 'button', className: 'fazlasi', textContent: (uiEnglish ? "Show more results" : 'Kalanları göster'), hidden: true });
  private dialog: HTMLDialogElement | null = null;
  private shown = PAGE;
  private latest = 0;
  private started = false;
  private site!: Searcher;
  private place: Place | null = null;

  connectedCallback(): void {
    if (this.started) return;
    this.started = true;
    const given = this.getAttribute('dizin');
    const folder = given === null ? new URL('.', import.meta.url) : new URL(given.replace(/\/?$/, '/'), document.baseURI);
    // Dizindeki adresler sitenin köküne göredir, dizin klasörü de kökün içinde durur.
    this.root = new URL(this.getAttribute('kok') ?? '..', this.hasAttribute('kok') ? document.baseURI : folder).href;
    this.searcher = this.site = new Searcher(async (name) => {
      const response = await fetch(new URL(name, folder));
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      return new Uint8Array(await response.arrayBuffer());
    });

    this.status.setAttribute('role', 'status');
    const label = make('label', { htmlFor: 'sorgu', textContent: this.getAttribute('etiket') ?? (uiEnglish ? "Search this site" : 'Sitede ara') });
    const body = make('div', { className: 'govde' }, label, this.input, this.status, make('slot'), this.list, this.more);
    this.input.setAttribute('part', 'kutu');
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.append(make('style', { textContent: STYLE }));
    if (this.hasAttribute('sayfada')) {
      shadow.append(body);
      const query = new URLSearchParams(location.search).get('ara');
      if (query) this.ask(query);
    } else {
      this.addDialog(shadow, body, label.textContent!);
    }

    this.input.addEventListener('focus', () => void this.searcher.warm().catch(() => {}), { once: true });
    this.input.addEventListener('input', () => {
      this.shown = PAGE;
      void this.run();
    });
    this.more.addEventListener('click', () => {
      const next = this.shown;
      this.shown = Infinity;
      void this.run().then(() => this.links()[next]?.focus());
    });
    body.addEventListener('keydown', (event) => this.move(event));
  }

  /** Kutuya yazılmış gibi arar. */
  ask(query: string): void {
    this.input.value = query;
    this.shown = PAGE;
    void this.run();
  }

  /** Aramayı başka bir dizine çevirir, `null` siteye döndürür. */
  use(place: Place | null): void {
    this.place = place;
    this.searcher = place ? new Searcher(place.load) : this.site;
    this.shown = PAGE;
    void this.run();
  }

  private addDialog(shadow: ShadowRoot, body: HTMLElement, label: string): void {
    const close = make('button', { type: 'button', className: 'kapat', textContent: (uiEnglish ? "Close" : 'Kapat') });
    const dialog = make('dialog', { ariaLabel: label }, close, body);
    this.dialog = dialog;
    const opener = make('button', { type: 'button', className: 'ac', textContent: label });
    const open = (): void => {
      if (dialog.open) return;
      dialog.showModal();
      this.input.focus();
      this.input.select();
    };
    opener.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.addEventListener('keydown', (event) => {
      const target = event.composedPath()[0] as HTMLElement;
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      event.preventDefault();
      open();
    });
    shadow.append(opener, dialog);
  }

  private links(): HTMLAnchorElement[] {
    return [...this.list.querySelectorAll('a')];
  }

  private move(event: KeyboardEvent): void {
    const links = this.links();
    const at = links.indexOf(event.target as HTMLAnchorElement);
    if (event.key === 'Enter' && event.target === this.input) {
      links[0]?.click();
    } else if (event.key === 'ArrowDown' && links[at + 1]) {
      event.preventDefault();
      links[at + 1]!.focus();
    } else if (event.key === 'ArrowUp' && at >= 0) {
      event.preventDefault();
      (links[at - 1] ?? this.input).focus();
    }
  }

  private async run(): Promise<void> {
    const mine = ++this.latest;
    const query = this.input.value;
    if (this.hasAttribute('sayfada')) {
      const address = new URL(location.href);
      if (query.trim()) address.searchParams.set('ara', query);
      else address.searchParams.delete('ara');
      history.replaceState(history.state, '', address);
    }
    const slow = setTimeout(() => {
      if (mine === this.latest) this.status.textContent = (uiEnglish ? "Searching…" : 'Aranıyor');
    }, 250);
    try {
      const results = await this.searcher.search(query, this.shown);
      if (mine === this.latest) this.show(query, results);
    } catch {
      if (mine !== this.latest) return;
      const again = make('button', { type: 'button', textContent: (uiEnglish ? "Try again" : 'Yeniden dene') });
      again.addEventListener('click', () => void this.run());
      this.status.replaceChildren((uiEnglish ? "Could not download the search index. " : 'Arama dizini indirilemedi. '), again);
      this.list.replaceChildren();
      this.more.hidden = true;
    } finally {
      clearTimeout(slow);
    }
  }

  private show(query: string, results: Results): void {
    const { total, hits, corrected } = results;
    const where = this.place?.where ?? 'sayfada';
    const parts = corrected.map(({ typed, used }) => (uiEnglish ? `No matches for “${typed}”. Showing results for “${used}”. ` : `“${typed}” ${this.place ? 'hiç' : 'sitede'} geçmiyor, “${used}” arandı. `));
    if (query.trim() === '') this.status.textContent = '';
    else this.status.textContent = parts.join('') + (total === 0 ? (uiEnglish ? "No results found." : `Hiçbir ${where} bulunamadı.`) : (uiEnglish ? `${total} ${total === 1 ? "result" : "results"} found.` : `${total} ${where} bulundu.`));
    this.list.replaceChildren(...hits.map((hit) => this.row(hit)));
    this.more.hidden = hits.length >= total;
    this.dispatchEvent(new CustomEvent('arabul-sonuc', { detail: { query, results }, bubbles: true }));
  }

  private row(hit: Hit): HTMLElement {
    const { url, title, section, excerpt } = hit;
    const { place } = this;
    const link = make('a', { href: new URL(url, this.root).href }, title || url);
    if (section) link.append(make('span', { className: 'bolum', textContent: section }));
    // Aynı sayfadaki başlığa gidince pencere kapanmalı.
    link.addEventListener('click', (event) => {
      this.dialog?.close();
      if (!place) return;
      event.preventDefault();
      place.open(hit);
    });
    return make('li', {}, link, make('p', {}, ...excerpt.map(({ text, match }) => (match ? make('mark', { textContent: text }) : text))));
  }
}

export { split };
customElements.define('arabul-kutusu', SearchBox);
