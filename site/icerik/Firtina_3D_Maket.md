# Yeni Nesil T-155 Fırtına – 1:50 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

> **Uyarı:** Resmi olmayan bir hobi maketidir. MSB, Türk Silahlı Kuvvetleri, BMC, ASELSAN, MKE veya başka bir kurumla bağlantısı yoktur.
> Ölçüler ve ayrıntılar kamuya açık sayfa ve fotoğraflardan çıkarılmıştır; teknik referans olarak kullanılmamalıdır.

**Yeni Nesil T-155 Fırtına** kundağı motorlu obüsünün yalnız dış görünüşünü veren basılabilir maketi. Kule döner.

![3/4 görünüm](render_34.png)

## Hizmette olduğunun kaynağı

- [MSB haftalık bilgilendirme haberi, 2 Nisan 2026](https://csavunma.com/msb-duyurdu-yeni-nesil-firtina-obusleri-ve-denizhan-envantere-girdi/.html): muhtelif miktarda yeni nesil T-155 Fırtına Kara Kuvvetleri envanterine alındı.
- [Teslimat haberi, 31 Ağustos 2023](https://www.defenceturk.net/kara-kuvvetlerine-yeni-nesil-firtina-obusu-teslimati).

Maket eski Fırtına'yı değil yeni nesli gösterir. Fotoğraflarda görülen ayırt edici yerler: kulenin arka solunda uzaktan komutalı silah istasyonu (SARP), sol ön yanakta yatay panjur ve hemen arkasında dar dikey panjur, namlunun iki yanında sis havanı sıraları, sağ arkada tel sepet.
2019 dönemi prototip fotoğraflarında panjur yerinde dört yuvarlak ızgara vardır; burada teslim edilen araçlardaki panjurlu hal alınmıştır.

## Ölçüler (1:50)

Gövde boyu, en ve yükseklik için ortak gövde tasarımını paylaşan [K9 değerleri](https://en.wikipedia.org/wiki/K9_Thunder) alındı; toplam boy ve silahlı yükseklik [Vikipedi'deki T-155 değerleriyle](https://tr.wikipedia.org/wiki/T-155_F%C4%B1rt%C4%B1na) uyumludur.

| | Gerçek | Maket |
|---|---|---|
| Gövde boyu | 7,44 m | 148,8 mm |
| En | 3,4–3,5 m | 70,3 mm (gövde 69,8) |
| Kule tavanı | 2,73 m | 55 mm |
| Silah istasyonu üstü | 3,43 m | 73 mm |
| Namlu ileride toplam boy | 12 m | 237,7 mm |

Anten uçları 89,6 mm'dedir. Stand 166 x 87 mm. Teker, etek, kule yüzü ve tavan yerleşimi fotoğraflardan oranlanmıştır.

1:50 seçildi: en uzun parçalar (stand 166 mm, namlu 153 mm) ve gövde A1 mini tablasına düz sığıyor, ayrıntılar 1:72'ye göre daha iyi çıkıyor.

## Parçalar

| STL | Parça | Baskı yönü |
|---|---|---|
| `1_alt_tekne` | alt tekne, arka kapı, ön alt levha | alt yüzü tablada |
| `2_palet_sol` | sol palet, tekerler, etek | iç yüzü tablada |
| `3_palet_sag` | sağ palet, tekerler, etek | iç yüzü tablada |
| `4_ust_govde` | üst gövde, farlar, aynalar | alt yüzü tablada |
| `5_kule` | kule | tabanı tablada |
| `6_namlu` | namlu | dik, ağız freni tablada |
| `7_uks` | uzaktan komutalı silah istasyonu | tabanı tablada |
| `8_seyir_destegi` | namlu seyir desteği | arka yüzü tablada, yatık |
| `9_anten_2adet` | anten, **2 adet basın** | düz yüzü tablada, yatık |
| `10_stand` | stand | alt yüzü tablada |

![parçalar](render_parcalar.png)

## Baskı

0,4 mm uç, 0,12 mm katman, destek yok. Dilimleme denemesi 2 duvar ve %15 dolguyla OrcaSlicer'da A1 mini ve Ender-3 V3 SE profilleriyle yapıldı; uyarı çıkmadı.
Antenler iki adet dahil tahmini süre A1 mini'de yaklaşık 9,5 saat, Ender-3 V3 SE'de 14 saat; filament 185–195 g.

- `6_namlu` uzun ve incedir, 5 mm kenarlık (brim) ekleyin ve dış duvarı yavaş basın.
- `7_uks`, `8_seyir_destegi` ve antenlerde de kenarlık iyi olur.
- Ayna sapları ve anten çubukları 1,2 mm'dir, parçayı tablaya oradan tutup sökmeyin.

`renksiz_STL` tek renk baskı içindir. Yeşil, kahve, siyah kamuflaj ve bayraklar renkli dosyalarda (`renkli_OBJ`, `renkli_GLB`) vardır, baskıda elle boyanır.

## Geçmeler

Her yanda boşluk 0,13 mm, ağızlar pahlı. Yuva çevresinde en az 0,6 mm cidar vardır.

| Birleşme | Pim | Derinlik |
|---|---|---|
| Paletler – alt tekne | arkada sivri uçlu, önde geniş kırık köşeli kama | 3,5 mm |
| Üst gövde – alt tekne | arkada D, önde dikdörtgen | 4,5 mm |
| Seyir desteği – üst gövde | bir köşesi kırık dikdörtgen | 3,6 mm |
| Kule – üst gövde | yuvarlak mil (20 mm), döner | 4 mm |
| Namlu – kule | kırık köşeli kare | 9 mm |
| Silah istasyonu – kule | D | 3,5 mm |
| Antenler – kule | kırık köşeli kare | 4 mm |

![montaj kesitleri](render_montaj.png)

## Montaj sırası

Bu sırada her adım, takılı parçalarla çakışmadan yerine gider (parça geometrisi adım adım kaydırılarak ölçüldü).

Yapıştırılacaklar: paletler, üst gövde, seyir desteği, namlu, silah istasyonu ve anten pimleri. Yapıştırılmayacaklar: kule (döner) ve stand.

1. Paletleri alt tekneye yandan itin. Sivri uçlu kama arkadadır.
2. Üst gövdeyi alt teknenin pimlerine yukarıdan oturtun.
3. Seyir desteğini ön güverteye takın, silindirler öne bakar; pimin kırık köşesi yüzünden ters oturmaz.
4. Namluyu masada kuleye takın.
5. Kuleyi namluyla birlikte yukarıdan mile indirin. Namlu desteğin üstüne gelir.
6. Silah istasyonunu ve iki anteni takın.
7. Maketi standdaki palet yuvalarına oturtun.

Destek takılıyken namlu kuleye ileriden sokulamaz, körük desteğe takılır. Kule, destek takılıyken de tam tur döner.

## Dış ayrıntılar

- Ön: far grupları, aynalar, seyir desteği, çeki kancaları, cer kutuları, güverte kapakları ve motor ızgarası, sürücü kapağı ve periskopları.
- Yanlar: palet baklaları, cer dişlisi, altı yol tekeri, avara, dalgalı etek, etek rayı ve cıvataları, kapaklar.
- Kule: panjurlar, üç yan kapak, sağda kutular ve yangın tüpü, sis havanları, namlu yatağı, komutan kapağı ve periskop halkası, nişangahlar, kaldırma halkaları, arkada sepet ve yuvarlak kapaklar, bayraklar.
- Arka: kapı, menteşe ve kol, stop lambaları, çeki halkaları, kutu.

| ![ön yakın plan](render_detay_on.png) | ![tavan yakın plan](render_detay_ust.png) |
|---|---|

## Emin olunmayanlar

- Tam karşıdan arka ve tam tepeden fotoğraf yoktu. Arka kapı bölgesi tek bir arka 3/4 fotoğrafa, tavan yerleşimi eğik fotoğraflara ve düşük çözünürlüklü bir hava görüntüsüne dayanır.
- Sağ yandaki kutuların ve arkadaki yuvarlak kapakların yeri ve ölçüsü yaklaşıktır.
- Silah istasyonunun ölçüsü ve iç hatları fotoğraftan tahmindir.
- Kamuflaj lekeleri gerçek desenle birebir değildir.
- Bilerek konmayanlar: firma logosu, plaka, kablolar, bayrak direği bayrakları, alt yüz.

## Dosyalar ve yeniden üretme

`firtina.py` (manifold3d, numpy, fontTools; yazı için Windows'taki Arial Bold) STL'leri, `firtina_blender.py` renkli modelleri, `firtina.blend` dosyasını ve renderları üretir. `ortak.py` geçme, yazı, stand ve dışa aktarma yardımcılarıdır.

```
python firtina.py
blender --background --factory-startup --python firtina_blender.py -- .
```

## Fotoğraf kaynakları

Yalnız bakmak için kullanıldı, depoda yoktur:

- DefenceTurk [2023](https://www.defenceturk.net/kara-kuvvetlerine-yeni-nesil-firtina-obusu-teslimati) ve [2024](https://www.defenceturk.net/wp-content/uploads/2025/02/T-155-Firtina-2-Obus-Sistemi-KMO-2-min-scaled.jpg) fotoğrafları (ön 3/4, yan ayrıntı)
- [Ulu Savunma](https://www.ulusavunma.com/wp-content/uploads/2025/02/Turkiye_Obus_T155_Firtina__.jpg) (arka 3/4)
- [Yeni Nesil Fırtına ve Poyraz videosu](https://i.ytimg.com/vi/BZHE2_OsWnI/maxresdefault.jpg) ve [havadan görüntü](https://i.ytimg.com/vi/KezmcUuNpQc/maxresdefault.jpg)
- [SavunmaSanayiST](https://savunmasanayist.com/wp-content/uploads/2019/03/firtina2_0.jpg) (prototip, ön 3/4)
- Yan oran için [bir eski Fırtına yan fotoğrafı](https://pbs.twimg.com/media/Fq7eNbBXwAEl6YN.jpg) (yalnız siluet)

## Lisans

Kod MIT (`LICENSE`), modeller ve görseller CC BY 4.0 (`LICENSE-MODELS`).
