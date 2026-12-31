# Static Search

[Türkçe](#türkçe-arabul)

Full-text search for static sites that understands Turkish morphology. A build-time indexer strips inflectional suffixes with a table-driven analyser (vowel harmony, consonant softening, vowel drop) and picks roots using a small lexicon plus evidence from the site's own text. The browser part is an 8 KB (gzipped) web component that downloads only the index chunks a query needs. On 102 inflected queries over the demo site it finds 97% of the relevant pages with 99.8% precision, against 85% and 89% for Pagefind with its Turkish stemming.

## Download

If you use the old `arabul.exe`, it cannot update itself: download `static-search.exe` once by hand. Your saved data stays.

[static-search.exe](https://github.com/osmantugraseker35-lab/static-search/releases/latest/download/static-search.exe) for Windows runs the same page as the browser demo, no installation. It is unsigned, so Windows warns on first launch: "More info", then "Run anyway". It needs WebView2, which Windows 11 includes, and checks GitHub for an update once at each launch.

## Türkçe: arabul

Statik siteler için Türkçe ekleri bilen arama. Site derlendikten sonra HTML sayfalarını dizinler, arama tarayıcıda çalışır, sunucu gerekmez. "Kitaplarımızdan" yazan kişi içinde yalnızca "kitabı" geçen sayfayı da bulur.

**[Dene](https://osmantugraseker35-lab.github.io/static-search/)**: 32 projemin açıklamasında arama yapar ve yazdığın sözcüğü köküyle eklerine ayırıp gösterir. Kendi Word, EPUB, metin ya da HTML dosyalarını açıp içlerinde de arayabilirsin, dosyalar tarayıcıdan çıkmaz.

![Arama kutusuna kanatlarımızdakilerden yazılmış, sözcük kanat-lar-ımız-daki-ler-den diye bölünmüş, altında kanat geçen sayfalar](docs/arama.jpg)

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
