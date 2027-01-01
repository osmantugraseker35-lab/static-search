# Static Search

Full-text search for static sites that understands Turkish suffixes.

**[Open in the browser](https://osmantugraseker35-lab.github.io/static-search/?lang=en)** · **[Download for Windows](https://github.com/osmantugraseker35-lab/static-search/releases/latest/download/static-search.exe)**

English · [Türkçe](#türkçe-arabul)

![Static Search](docs/screenshot-en.webp)

It is search for static sites that knows Turkish suffixes. It indexes the HTML pages after the site is built, the search runs in the browser and no server is needed. Someone typing "kitaplarımızdan" (from our books) also finds a page that only says "kitabı" (the book). In Turkish the app is called arabul.

The browser demo searches the descriptions of 32 of my projects and shows the word you type split into its root and suffixes. You can also open your own Word, EPUB, text or HTML files and search inside them; the files do not leave the browser. The part in the browser is a web component of 8 KB (gzipped) that downloads only the index chunks a query needs.

## Download

For Windows: [static-search.exe](https://github.com/osmantugraseker35-lab/static-search/releases/latest/download/static-search.exe). Download and double-click; no installation. It is the same page as the browser demo.

It is unsigned, so Windows warns on first launch: "More info", then "Run anyway". It needs WebView2, which Windows 11 includes, and checks GitHub for a new version once at each launch.

If you use the old `arabul.exe`, it cannot update itself: download `static-search.exe` once by hand. Your saved data stays.

## Usage

Needs Node 22 or newer. After building your site, give it the output folder:

```
npx github:osmantugraseker35-lab/static-search _site
```

The index is written to `_site/arabul/`. Add this to your pages:

```html
<script type="module" src="/arabul/arabul.js"></script>
<arabul-kutusu></arabul-kutusu>
```

The button or the `/` key opens the search window. Arrow keys move through the results.

The `<main>` element of each page is indexed, or `<article>` if there is none, or else `<body>`. Navigation, footer, hidden elements and those marked `data-arama="yok"` are left out. Pages with `noindex` are skipped. Use `--content ".post"` for another part and `--exclude draft` for a folder to leave out.

| Attribute | What it does |
| --- | --- |
| `etiket` | Text of the button and the box |
| `sayfada` | Opens no window, stays in place. The search is kept in the address as `?ara=` and can be shared. |
| `dizin` | Address of the index folder, if it is not next to the script |
| `kok` | Root address of the site, if it is not one level above the index folder |

Font and colours come from the page. Change them with `--arabul-vurgu`, `--arabul-zemin`, `--arabul-cizgi`, `--arabul-soluk`, `--arabul-odak` and `--arabul-kose`.

The command line writes in English; `--lang tr` switches to Turkish.

### What can be typed in the box

| Typed | Meaning |
| --- | --- |
| `kanat montajı` | Both must appear. If no page has both, those with one are shown. |
| `"ince duvar"` | Side by side, suffixes may differ |
| `duvar -ince` | Without "ince" |
| `ucagin` | Found without Turkish letters too |
| `yazcı` | If not on the site, the closest spelling is searched and you are told |

## How it works

**Suffixes.** A Turkish noun can take thousands of forms, so suffixes are removed with a table, not a list. [suffixes.ts](src/lang/suffixes.ts) holds which suffix may follow which and takes the word apart from the end. At each step it looks at vowel harmony, consonant softening (kitabı, kitap), vowel drop (şehri, şehir) and vowel narrowing (bekliyor, bekle). Derivational suffixes that make a new meaning, like "kitaplık" (bookcase), are mostly kept, because someone looking for a book is not looking for a bookcase.

**Roots.** "Kalem" (pencil) can also be read as "kale" (castle) plus "-m". While indexing, a hand-written root lexicon and the site's own text decide: a root not in the lexicon is accepted if it appears on the site with several different suffixes. The lexicon is not sent to the browser.

**Index.** Words are sorted by root and split into 16 KB chunks. Entering the box downloads the list of chunks, typing downloads only the relevant chunk, and showing results downloads the text of those pages.

**Ranking.** BM25. A hit in the page name counts 8 times, in a heading 3 times, and the score rises when the searched words are close together.

## Measurements

Compared with [Pagefind](https://pagefind.app) 1.6.0 on the same pages with the same queries. Pagefind is far more mature, supports dozens of languages and has Turkish stemming. 34 words were picked at random from the demo site, I marked which spellings should be found, and each word was searched in three forms (102 queries).

| | arabul | Pagefind |
| --- | --- | --- |
| Share of pages that should be found that were found | 97.2% | 85.1% |
| Share of found pages that were right | 99.8% | 88.8% |
| Found when typed without Turkish letters | 94.8% | 80.7% |
| Downloaded on the first search, script included | 45 KB | 139 KB |
| Whole index (32 pages, 29,000 words) | 189 KB | 232 KB |

These queries exposed two bugs on the first run. Before the fixes the numbers were 95.3%, 99.0% and 89.0%.

Stemming was measured separately. On words not looked at before and grouped by hand, 96.2% of the pairs from the same root were joined, with no false joins. Snowball's Turkish stemmer reaches 46.6% there, and 2.6% of what it joins is wrong. The data and how to run it again are in [olcum](olcum/).

The tests generate more than 20,000 word forms from the table and check that the root is recovered, and on random sites compare the results from the index with a slow search that reads the pages one by one.

## Limits

- It does not look at meaning: "gül" finds both the rose and laughing.
- The root of a word that is not in the lexicon and appears on the site in only one form can be wrong.
- Pages whose `lang` is not `tr` are indexed, but no suffixes are removed on them.
- The whole page list is in one file. It was designed for up to a few thousand pages; I have not tried more.
- Needs Chrome 123, Safari 17.5 or Firefox 120 or newer.

## Development

```
npm install
npm test
npm run site
```

The last command builds the demo site into `_site`.

## License

MIT. The font on the demo site is Andika, SIL Open Font License 1.1.

## Choosing pages

`arabul site --pattern "blog/**/*.html" --pattern "index.html" --exclude blog/draft` scans the HTML pages matching either pattern. Paths are relative to the site root. Excluded ones are always skipped. Patterns need Node 22.5+.

## Disclaimer

Software and documents may contain errors. Verify results and back up your data before important operations. To the extent permitted by applicable law, I accept no liability for wrong calculations, incomplete or incorrect results, data loss, user mistakes or other damage that may arise from using this material.

---

# Türkçe: arabul

Statik siteler için Türkçe ekleri bilen arama.

**[Tarayıcıda aç](https://osmantugraseker35-lab.github.io/static-search/?lang=tr)** · **[Windows için indir](https://github.com/osmantugraseker35-lab/static-search/releases/latest/download/static-search.exe)**

[English](#static-search) · Türkçe

![Static Search, Türkçe arayüz](docs/screenshot-tr.webp)

Statik siteler için Türkçe ekleri bilen arama. Site derlendikten sonra HTML sayfalarını dizinler, arama tarayıcıda çalışır, sunucu gerekmez. "Kitaplarımızdan" yazan kişi içinde yalnızca "kitabı" geçen sayfayı da bulur.

**[Dene](https://osmantugraseker35-lab.github.io/static-search/)**: 32 projemin açıklamasında arama yapar ve yazdığın sözcüğü köküyle eklerine ayırıp gösterir. Kendi Word, EPUB, metin ya da HTML dosyalarını açıp içlerinde de arayabilirsin, dosyalar tarayıcıdan çıkmaz.

## İndir

Eski `arabul.exe` dosyasını kullanıyorsan kendini güncelleyemez: `static-search.exe` dosyasını bir kez elle indir. Kayıtların durur.

Windows için [static-search.exe](https://github.com/osmantugraseker35-lab/static-search/releases/latest/download/static-search.exe): indirip çift tıkla, kurulum istemez. Deneme sayfasının aynısıdır.

Exe imzasız olduğu için Windows ilk açılışta uyarır: "Ek bilgi", sonra "Yine de çalıştır". WebView2 ister, Windows 11'de hazır gelir. Her açılışta bir kez yeni sürüm için GitHub'a bakar.

## Kullanım

Node 22 ya da sonrası gerekir. Siteyi derledikten sonra çıktı klasörünü ver:

```
npx github:osmantugraseker35-lab/static-search _site
```

Dizin `_site/arabul/` içine yazılır. Sayfalara şunu ekle:

```html
<script type="module" src="/arabul/arabul.js"></script>
<arabul-kutusu></arabul-kutusu>
```

Düğmeye ya da `/` tuşuna basınca arama penceresi açılır. Sonuçlar arasında ok tuşlarıyla gezilir.

Her sayfanın `<main>` öğesi dizinlenir, yoksa `<article>`, o da yoksa `<body>`. Gezinti, altbilgi, gizli öğeler ve `data-arama="yok"` verilenler girmez. `noindex` olan sayfalar atlanır. Başka bir kısım için `--icerik ".yazi"`, dışarıda kalacak klasör için `--haric taslak` kullanılır.

| Nitelik | Ne yapar |
| --- | --- |
| `etiket` | Düğmenin ve kutunun yazısı |
| `sayfada` | Pencere açmaz, bulunduğu yerde durur. Arama adreste `?ara=` ile saklanır, paylaşılabilir. |
| `dizin` | Dizin klasörünün adresi, betiğin yanında değilse |
| `kok` | Sitenin kök adresi, dizin klasörünün bir üstü değilse |

Yazı tipi ve renkler sayfadan gelir. `--arabul-vurgu`, `--arabul-zemin`, `--arabul-cizgi`, `--arabul-soluk`, `--arabul-odak` ve `--arabul-kose` ile değiştirilir.

Komut satırı İngilizce yazar, `--lang tr` ile Türkçeye geçer.

### Arama kutusuna yazılabilenler

| Yazılan | Anlamı |
| --- | --- |
| `kanat montajı` | İkisi de geçsin. İkisinin birden geçtiği sayfa yoksa biri geçenler gelir. |
| `"ince duvar"` | Yan yana geçsin, ekleri farklı olabilir |
| `duvar -ince` | İnce geçmesin |
| `ucagin` | Türkçe harfler olmadan da bulur |
| `yazcı` | Sitede yoksa en yakın yazılış aranır ve bu söylenir |

## Nasıl çalışır

**Ekler.** Türkçede bir ismin binlerce çekimi olabildiği için ekler listeyle değil tabloyla sökülür. [suffixes.ts](src/lang/suffixes.ts) hangi ekten sonra hangisinin gelebildiğini tutar ve sözcüğü sondan başa çözer. Her adımda ünlü uyumuna, yumuşamaya (kitabı, kitap), ünlü düşmesine (şehri, şehir) ve daralmaya (bekliyor, bekle) bakar. "Kitaplık" gibi yeni anlam kuran yapım ekleri çoğunlukla sökülmez, çünkü kitap arayan kitaplık aramıyordur.

**Kökler.** "Kalem" sözcüğü "kale" ve "-m" diye de çözülebilir. Dizinlerken elle yazılmış bir kök sözlüğü ve sitenin kendi metni karar verir: sözlükte olmayan bir kök, sitede birkaç farklı ekle geçiyorsa kabul edilir. Sözlük tarayıcıya gitmez.

**Dizin.** Sözcükler köklerine göre sıralanıp 16 KB'lık öbeklere bölünür. Arama kutusuna girilince öbeklerin listesi, yazınca yalnızca ilgili öbek, sonuçlar gösterilirken de o sayfaların metni iner.

**Sıralama.** BM25. Sayfa adında geçmek 8, başlıkta geçmek 3 kat sayılır, aranan sözcükler birbirine yakınsa puan artar.

## Ölçümler

Aynı sayfalar, aynı sorgularla [Pagefind](https://pagefind.app) 1.6.0 ile karşılaştırıldı. Pagefind çok daha olgun ve onlarca dili destekliyor, Türkçe kök bulması da var. Deneme sitesinden rastgele 34 sözcük seçildi, hangi yazılışların bulunması gerektiğini ben işaretledim, her sözcük üç çekimle arandı (102 sorgu).

| | arabul | Pagefind |
| --- | --- | --- |
| Bulunması gereken sayfalardan bulunan | %97,2 | %85,1 |
| Bulunanlardan doğru olan | %99,8 | %88,8 |
| Türkçe harfler olmadan yazılınca bulunan | %94,8 | %80,7 |
| İlk aramada inen, betik dahil | 45 KB | 139 KB |
| Dizinin tamamı (32 sayfa, 29.000 sözcük) | 189 KB | 232 KB |

Bu sorgular ilk çalıştırmada iki hatayı ortaya çıkardı. Düzeltmeden önceki sayılar sırasıyla %95,3, %99,0 ve %89,0 idi.

Kök bulmayı ayrıca ölçtüm. Önceden bakılmamış, elle gruplanmış sözcüklerde aynı kökten olan çiftlerin %96,2'si birleşti, yanlış birleşen olmadı. Snowball'ın Türkçe kök bulucusunda bu %46,6 ve birleştirdiklerinin %2,6'sı yanlış. Veriler ve yeniden çalıştırma [olcum](olcum/) klasöründe.

Testler tablodan 20.000'den fazla çekim üretip kökünün geri bulunduğuna bakar, rastgele sitelerde dizinden gelen sonucu sayfaları tek tek okuyan yavaş bir aramayla karşılaştırır.

## Sınırlar

- Anlama bakmaz: "gül" yazınca çiçeği de gülmeyi de bulur.
- Sözlükte olmayan ve sitede tek bir çekimle geçen sözcüğün kökü yanlış bulunabilir.
- `lang` niteliği `tr` olmayan sayfalar dizine girer ama o sayfalarda ek sökülmez.
- Bütün sayfa listesi tek dosyada durur. Birkaç bin sayfaya kadar düşünüldü, daha büyüğünde denemedim.
- Chrome 123, Safari 17.5 ya da Firefox 120 ve sonrası gerekir.

## Geliştirme

```
npm install
npm test
npm run site
```

Son komut deneme sitesini `_site` içine kurar.

## Lisans

MIT. Deneme sitesindeki yazı tipi Andika, SIL Open Font License 1.1.

## Sayfa seçimi

`arabul site --desen "blog/**/*.html" --desen "index.html" --haric blog/taslak` iki desenden birine uyan HTML sayfalarını tarar. Yollar site köküne göredir. Hariç tutulanlar her zaman atlanır. Desenler için Node 22.5+ gerekir.

## Sorumluluk reddi

Yazılım ve belgeler hata içerebilir. Önemli işlemlerden önce sonuçları doğrulayın ve verilerinizi yedekleyin. Hatalı hesaplama, eksik veya yanlış sonuç, veri kaybı, kullanım hatası ya da bu içeriklerin kullanımından doğabilecek diğer zararlar için yürürlükteki hukukun izin verdiği ölçüde hiçbir sorumluluk kabul etmiyorum.
