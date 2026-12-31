/** Arama kutusunun yazıları. Dil, kutuyu saran en yakın `lang` niteliğinden okunur. */
const tr = {
  more: 'Kalanları göster',
  label: 'Sitede ara',
  close: 'Kapat',
  searching: 'Aranıyor',
  retry: 'Yeniden dene',
  failed: 'Arama dizini indirilemedi. ',
  onPage: 'sayfada',
  corrected: (typed: string, used: string, own: boolean) => `“${typed}” ${own ? 'hiç' : 'sitede'} geçmiyor, “${used}” arandı. `,
  none: (where: string) => `Hiçbir ${where} bulunamadı.`,
  found: (total: number, where: string) => `${total} ${where} bulundu.`,
};

const en: typeof tr = {
  more: 'Show more results',
  label: 'Search this site',
  close: 'Close',
  searching: 'Searching…',
  retry: 'Try again',
  failed: 'Could not download the search index. ',
  onPage: 'page',
  corrected: (typed, used) => `No matches for “${typed}”, searched for “${used}” instead. `,
  none: (where) => `No ${where} matches.`,
  found: (total, where) => `Found in ${total} ${where}${total === 1 ? '' : 's'}.`,
};

export const TEXT = { en, tr };
