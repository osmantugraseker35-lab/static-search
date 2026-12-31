const uiEnglish = typeof document !== 'undefined' && document.documentElement.lang === 'en';
/** Ziyaretçinin kendi dosyalarında arama. Dosyalar bu tarayıcıdan çıkmaz. */
import type { Source } from '../src/build/assemble.ts';
import { placed } from '../src/format.ts';
import type { Hit } from '../src/search/searcher.ts';
import type { SearchBox } from '../src/ui/element.ts';
import type { Answer, Order } from './isci.ts';
import { ACCEPT } from './oku.ts';

const find = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

/** Okunan metinler, sayfa yeniden açılınca dursun diye. */
async function shelf<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  try {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('arabul', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('dosyalar');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return await new Promise<T>((resolve, reject) => {
      const request = work(database.transaction('dosyalar', mode).objectStore('dosyalar'));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch {
    // Gizli pencerede depo kapalı olabilir, dosyalar bu oturumluk kalır.
    return undefined;
  }
}

/** Metni eşleşen sözcükler işaretli gösterir. */
function show({ title, page, at, url }: Hit): void {
  const viewer = find<HTMLDialogElement>('okuma');
  find('okuma-baslik').textContent = title;
  const headings = new Set(page.sections.map(([place]) => place));
  const words = placed(page.text);
  const marks: HTMLElement[] = [];
  let [start, next] = [0, 0];
  const lines = page.text.split('\n').map((line) => {
    const end = start + line.length;
    const first = words[next];
    const element = document.createElement(first && first.start < end && headings.has(first.at) ? 'h3' : 'p');
    let cursor = start;
    for (; next < words.length && words[next]!.start < end; next++) {
      const word = words[next]!;
      if (!at.has(word.at)) continue;
      const mark = document.createElement('mark');
      mark.textContent = page.text.slice(word.start, word.end);
      marks.push(mark);
      element.append(page.text.slice(cursor, word.start), mark);
      cursor = word.end;
    }
    element.append(page.text.slice(cursor, end));
    start = end + 1;
    return element;
  });
  // İlk satır başlıktır, yukarıda yazıyor.
  find('okuma-metin').replaceChildren(...lines.slice(1));

  const inText = marks.filter((mark) => !lines[0]!.contains(mark));
  const section = page.sections.find(([, id]) => url.endsWith(`#${encodeURIComponent(id)}`));
  const opening = section ? inText.findIndex((mark) => mark.parentElement!.compareDocumentPosition(lines.find((line) => line.tagName === 'H3' && line.textContent === section[2])!) & Node.DOCUMENT_POSITION_PRECEDING) : 0;
  let current = Math.max(0, opening);
  const go = (to: number): void => {
    inText[current]?.classList.remove('buradaki');
    current = (to + inText.length) % inText.length;
    inText[current]!.classList.add('buradaki');
    inText[current]!.scrollIntoView({ block: 'center' });
    find('okuma-sira').textContent = `${current + 1} / ${inText.length}`;
  };
  for (const [id, by] of [['onceki', -1], ['sonraki', 1]] as const) {
    find<HTMLButtonElement>(id).hidden = inText.length < 2;
    find(id).onclick = () => go(current + by);
  }
  find('okuma-sira').textContent = '';
  viewer.showModal();
  if (inText.length > 0) go(current);
}

export function ownFiles(box: SearchBox, changed: (own: boolean) => void): void {
  const picker = find<HTMLInputElement>('dosya');
  const status = find('dosya-durum');
  const list = find('dosya-liste');
  const leave = find<HTMLButtonElement>('projeler');
  picker.accept = ACCEPT;
  let sources: Source[] = [];
  let worker: Worker | null = null;

  function render(): void {
    const own = sources.length > 0;
    find('dosya-sec').textContent = own ? (uiEnglish ? "Add files" : 'Dosya ekle') : (uiEnglish ? "Choose files" : 'Dosya seç');
    leave.hidden = !own;
    list.hidden = !own;
    list.replaceChildren(...sources.map(({ title }) => Object.assign(document.createElement('li'), { textContent: title })));
    changed(own);
  }

  function index(kept: Source[], files: File[]): void {
    worker?.terminate();
    worker = new Worker(new URL('isci.js', import.meta.url), { type: 'module' });
    status.textContent = files.length > 0 ? (uiEnglish ? "Reading files…" : 'Dosyalar okunuyor') : (uiEnglish ? "Opening your files…" : 'Dosyaların açılıyor');
    worker.onerror = () => (status.textContent = (uiEnglish ? "Could not read the files. Try selecting fewer files." : 'Dosyalar okunamadı. Daha azıyla yeniden dene.'));
    worker.onmessage = ({ data }: MessageEvent<Answer>) => {
      worker?.terminate();
      worker = null;
      sources = data.sources;
      const bad = data.unread.length > 0 ? (uiEnglish ? `Could not read: ${data.unread.join(", ")}. ` : `Okunamadı: ${data.unread.join(', ')}. `) : '';
      status.textContent = `${bad}${sources.length > 0 ? (uiEnglish ? `Searching ${sources.length} ${sources.length === 1 ? "document" : "documents"}.` : `${sources.length} yazının içinde aranıyor.`) : ''}`;
      if (sources.length > 0) {
        box.use({ load: async (name) => data.index.get(name)!, open: show, where: (uiEnglish ? "documents" : 'yazıda') });
        if (files.length > 0) void shelf('readwrite', (store) => store.put(sources, 'son'));
      }
      render();
    };
    worker.postMessage({ sources: kept, files } satisfies Order);
  }

  const add = (files: FileList | null | undefined): void => {
    if (files?.length) index(sources, [...files]);
  };
  find('dosya-sec').onclick = () => picker.click();
  picker.onchange = () => {
    add(picker.files);
    picker.value = '';
  };
  addEventListener('dragover', (event) => event.preventDefault());
  addEventListener('drop', (event) => {
    event.preventDefault();
    add(event.dataTransfer?.files);
  });
  leave.onclick = () => {
    sources = [];
    status.textContent = '';
    box.use(null);
    void shelf('readwrite', (store) => store.delete('son'));
    render();
  };
  void shelf<Source[] | undefined>('readonly', (store) => store.get('son')).then((kept) => {
    if (kept?.length && sources.length === 0 && !worker) index(kept, []);
  });
}
