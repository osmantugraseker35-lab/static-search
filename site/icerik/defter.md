# defter

[![test](https://github.com/osmantugraseker35-lab/defter/actions/workflows/ci.yml/badge.svg)](https://github.com/osmantugraseker35-lab/defter/actions/workflows/ci.yml)

Tek dosyada çalışan küçük bir SQL veritabanı. Python'la sıfırdan yazıldı: dosya biçimi, B+ ağacı,
işlem günlüğü, SQL ayrıştırıcı ve sorgu planlayıcı bu depoda. Başka bir pakete ihtiyacı yok.

Amaç SQLite'ın yerini almak değil, bir veritabanının içinde ne döndüğünü okunabilir kodla göstermek.
Yine de sonuçlarının doğruluğu gerçek SQLite'a karşı sınanıyor ve elektrik kesintisine dayanıyor.

*A small single-file SQL database written from scratch in Python with no dependencies: paged B+tree storage,
write-ahead log, cost-based planner. Tested against real SQLite with random queries and against simulated power
cuts at every disk write.*

## Kurulum

Python 3.11 ya da üstü gerekir.

```
pip install git+https://github.com/osmantugraseker35-lab/defter
```

## Kullanım

```python
import defter

with defter.connect("kitaplik.db") as db:
    db.execute("CREATE TABLE kitap (id INTEGER PRIMARY KEY, ad TEXT NOT NULL, sayfa INTEGER)")
    db.executemany("INSERT INTO kitap (ad, sayfa) VALUES (?, ?)", [("İnce Memed", 436), ("Tutunamayanlar", 724)])

    for ad, sayfa in db.execute("SELECT ad, sayfa FROM kitap WHERE sayfa > ?", [500]):
        print(ad, sayfa)

    with db.transaction():  # hata çıkarsa ikisi de geri alınır
        db.execute("UPDATE kitap SET sayfa = sayfa + 1")
        db.execute("DELETE FROM kitap WHERE ad LIKE 'tutun%'")
```

Komut satırından:

```
defter kitaplik.db                       # etkileşimli kabuk
defter kitaplik.db -c "SELECT * FROM kitap"
defter kitaplik.db < yedek.sql
```

Hatalar yerini gösterir:

```
yazar adında sütun yok.
  SELECT ad FROM kitap WHERE yazar = 2;
                             ^
```

## Neler var

- `SELECT`: `JOIN`, `LEFT JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `DISTINCT`, `ORDER BY`, `LIMIT`/`OFFSET`
- Alt sorgular: `IN`, `EXISTS`, tek değerli; dıştaki satıra bağlı olanlar da çalışır
- `INSERT` (`SELECT`'ten de), `UPDATE`, `DELETE`, `CREATE`/`DROP TABLE` ve `INDEX`
- `PRIMARY KEY`, `UNIQUE`, `NOT NULL`, `DEFAULT`, çok sütunlu indeks
- `BEGIN`, `COMMIT`, `ROLLBACK`. Tablo açıp silmek de geri alınabilir
- `EXPLAIN` ile sorgunun nasıl çalışacağını görmek

Türler `INTEGER`, `REAL` ve `TEXT`. Türü tutmayan değer kabul edilmez, metin kendiliğinden sayıya dönmez.

## Nasıl çalışıyor

```
SQL metni ─ lexer ─ parser ─ plan ─ expr ─┐
                                          ├─ access ─ btree ─ pager ─ wal ─ dosya
                              engine ─────┘
```

**Dosya.** 4 KB'lık sayfalardan oluşur ([pages.py](src/defter/pages.py)). Her tablo ve her indeks bir B+ ağacıdır
([btree.py](src/defter/btree.py)); tablo tanımlarının durduğu katalog da öyle. Sığmayan uzun değerler taşma
sayfalarına zincirlenir. Her sayfanın sonunda sağlaması vardır, diskte tek bit değişse okunurken anlaşılır.

**Anahtarlar.** Değerler, bayt sırası SQL sırasıyla aynı olacak biçimde kodlanır ([codec.py](src/defter/codec.py)).
Böylece ağaç türleri bilmek zorunda kalmaz ve `(yazar_id, yil)` gibi çok sütunlu bir indeks düz bayt
karşılaştırmasıyla aranır.

**İşlemler.** Değişen sayfalar önce günlüğe yazılır, asıl dosyaya sonra taşınır ([wal.py](src/defter/wal.py)).
Günlükteki her kaydın özeti bir öncekine bağlıdır. Makine yazmanın ortasında kapanırsa zincir orada kopar ve
yarım işlem açılışta yok sayılır.

**Planlayıcı.** Tablo büyüklüğünü ağacın dallarından kestirir, olası birleştirme sırasını ve erişim yolunu okunacak
satır sayısına göre seçer ([plan.py](src/defter/plan.py)). 200 yazar ve 4000 kitapla:

```
EXPLAIN SELECT y.ad, COUNT(*) AS kitap, MAX(k.sayfa) AS en_uzun
FROM kitap k JOIN yazar y ON y.id = k.yazar_id
WHERE y.dogum < 1940 AND k.yil >= 1960
GROUP BY y.id, y.ad HAVING COUNT(*) > 1 ORDER BY en_uzun DESC LIMIT 3;

SINIRLA ilk 3
  SIRALA MAX(k.sayfa) DESC
    SÜZ COUNT(*) > 1
      GRUPLA y.id, y.ad
        TARA yazar y: tüm tablo, süz y.dogum < 1940
        ARA kitap k: indeks kitap_yazar (y.id = k.yazar_id AND k.yil >= 1960), süz k.yil >= 1960 AND y.id = k.yazar_id
```

Sorguda `kitap` önce yazılmış olsa da süzülen `yazar`dan başlıyor, kitapları indeksle buluyor.

## Doğruluk

Testlerin çoğu elle yazılmış örnek değil:

- **SQLite ile karşılaştırma.** Rastgele şema, veri ve sorgu üretilip ikisine birden verilir, sonuçlar aynı
  olmalıdır. Her çalıştırmada 7.200 sorgu ve 6.000 değişiklik komutu denenir
  ([test_sqlite_karsilastirma.py](tests/test_sqlite_karsilastirma.py)).
- **Elektrik kesintisi.** Sahte bir disk, her yazma noktasında sırayla kesilir. `fsync` edilmemiş yazmaların rastgele
  bir kısmı kaybolur, bir kısmı 512 baytta yarım kalır, kurtarma sırasında bir kez daha kesilir. Dosya her
  seferinde son işlemin ya öncesinde ya sonrasında olmalıdır ([test_cokme.py](tests/test_cokme.py)).
- **Bütünlük denetimi.** `.kontrol` komutu ve testler, her sayfanın tam bir yerden gösterildiğine, ağaçların sıralı ve
  dengeli olduğuna, indekslerin tabloyla uyuştuğuna bakar ([check.py](src/defter/check.py)).

Bu testler yazılırken üç gerçek hata buldu: sayfalarda sağlama yoktu, `ROUND(1.15, 1)` yanlış yöne
yuvarlıyordu, sırayla eklemede yapraklar yarı boş kalıyordu.

SQLite'tan bilerek ayrıldığı iki yer var. `UPDATE t SET id = id + 1` çakışma saymaz, çünkü tekillik komut bitince
denetlenir. `UPDATE` içindeki alt sorgu da tablonun yarı güncellenmiş hâlini değil, komuttan önceki hâlini görür.

## Hız

50.000 satır, i5-11400F, Windows 11, Python 3.12. Saniyedeki işlem sayısı, üç çalıştırmanın ortancası:

| | defter | SQLite |
|---|---:|---:|
| Tek işlemde ekleme (satır) | 26.219 | 736.129 |
| Birincil anahtarla arama (sorgu) | 13.852 | 220.572 |
| İndeksle arama, 50 satır (sorgu) | 3.082 | 24.935 |
| Tam tarama (satır) | 375.760 | 25.754.610 |
| Gruplama (satır) | 343.533 | 4.147.072 |
| Satır başına bir işlem, fsync'li (işlem) | 512 | 572 |

C ile yazılmış SQLite 8 ile 69 kat arası hızlı. Her satırı ayrı işlemde diske yazınca fark kapanıyor, çünkü orada
süreyi disk belirliyor. Ölçümü `uv run python olcum.py` tekrarlar.

## Sınırlar

- Aynı anda tek bağlantı. İkincisi `LockedError` alır.
- İndekslenen değer en çok 900 bayt.
- `LIKE` büyük küçük harfi yalnızca ASCII'de eşit sayar, `İ` ile `i` ayrıdır.
- Bir işlemin değiştirdiği sayfalar bitene kadar bellekte durur.
- `ALTER TABLE`, `UNION`, pencere işlevleri, görünümler, tetikleyiciler, yabancı anahtar yok.
- Planlayıcı sütunların dağılımını bilmez, yalnızca tablo büyüklüğüne ve koşulun türüne bakar.

## Geliştirme

```
uv sync
uv run pytest -n auto
uv run ruff check . && uv run mypy
```

Lisans: [MIT](LICENSE)
