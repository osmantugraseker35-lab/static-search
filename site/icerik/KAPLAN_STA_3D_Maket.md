# FNSS KAPLAN STA paletli silah taşıyıcı araç: 1:36 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

> Resmi olmayan bir hobi maketidir. FNSS, SSB, Türk Silahlı Kuvvetleri ya da başka bir kurumla bağlantısı yoktur.
> Ölçüler ve ayrıntılar kamuya açık sayfa ve fotoğraflardan çıkarılmıştır.

Durağan, yalnız dış görünüş. TSK'ya teslim edilen paletli araç modellendi: 5 yol tekeri, önde cer dişlisi, arkada avara, iki lançerli uzaktan komutalı kule, arkada rampa ve su pervaneleri.

![3/4 görünüm](render_34.png)

## Ölçüler

| | Gerçek | Maket |
|---|---|---|
| Boy | 5,6 m | 155,9 mm |
| En | 3,0 m | 83,9 mm |
| Yükseklik (kule kamerası üstü) | 3,1 m | 87 mm |
| Yol tekeri çapı | yaklaşık 0,58 m | 16 mm |

Boy, en ve yükseklik [Army Recognition bilgi sayfasından](https://armyrecognition.com/military-products/army/anti-tank-systems-and-vehicles/tracked-anti-tank-vehicles/kaplan-sta-anti-tank-tracked-armored-vehicle-fnss-technical-data-fact-sheet). Anten hariç. Stand 168 x 99 mm.

## Parçalar

| STL | Parça | Baskı yönü |
|---|---|---|
| `01_alt_govde` | paletler arasındaki alt tekne | alt yüzü tablada |
| `02_palet_sol` | sol palet, tekerlerle tek parça | dış yüzü tablada, pimler yukarı |
| `03_palet_sag` | sağ palet | aynı |
| `04_ust_govde` | üst gövde, kapaklar, sandıklar, pervaneler, aynalar, anten | alt yüzü tablada |
| `05_zirh_sol` | sol yan zırh plakası (cıvatalı) | düz yüzü tablada |
| `06_zirh_sag` | sağ yan zırh plakası (avadanlıklı) | düz yüzü tablada |
| `07_rampa` | arka rampa | düz yüzü tablada |
| `08_dalga_kiran` | ön eğik sacdaki dalga kıran | düz yüzü tablada |
| `09_kule` | kule, makineli tüfek, kamera rafı | dik, tabanı tablada |
| `10_firlatici` | iki lançer ve komutan kamerası | dik, düz altı tablada |
| `11_nisangah` | nişangâh kutusu | dik |
| `12_stand` | stand | alt yüzü tablada |

`renksiz_STL` tek renk baskı içindir. Kamuflaj ve ayrıntı renkleri `renkli_OBJ` ve `renkli_GLB` dosyalarındadır.

## Baskı

0,4 mm uç, 0,12 mm katman, destek yok. Palet bakla araları, tekerlerin arkasındaki oyuklar (en uzun açıklık yaklaşık 15 mm) ve yuva tavanları köprü olarak basılır.
Dilimleyicide denenmedi. Anten ve aynalar incedir, sökerken dikkat edin.

## Montaj

Bütün geçmelerde her yanda 0,13 mm boşluk vardır. Plakalar pimsizdir, kendi ceplerine oturur. Yan zırh plakalarının arkasında birer oyuk, ceplerinde birer kama vardır (solda ve sağda farklı yerde).

1. Sol ve sağ paleti alt tekneye yandan takın (arkada D pim, önde dikdörtgen pim).
2. Üst gövdeyi alt teknenin üstüne oturtun.
3. Yan zırh plakalarını ceplerine yapıştırın. Avadanlıklı olan sağa, yalnız cıvatalı olan sola. Ayrıntılı yüz dışarı; yanlış ya da ters takılan plaka en az 1 mm dışarıda kalır.
4. Rampayı arkaya (dar kenarı üstte), dalga kıranı ön eğik saca (geniş kenarı aşağıda) yapıştırın.
5. Kuleyi milin üstüne koyun. Yapıştırmayın, döner.
6. Fırlatıcıyı ve nişangâhı kuleye yapıştırın (D pimler tek yönde girer).
7. Maketi standa koyun.

![parçalar](render_parcalar.png)

![montaj kesitleri](render_montaj.png)

| ![ön yakın](render_detay_on.png) | ![üst yakın](render_detay_ust.png) |
|---|---|

| ![ön](render_on.png) | ![arka](render_arka.png) |
|---|---|

![yan](render_yan.png)

![üst](render_ust.png)

![stand](render_stand.png)

## Tahminler

- Boy, en, yükseklik dışındaki bütün ölçüler fotoğraflardan oranlandı.
- Tam üstten fotoğraf bulunamadı. Kapakların, periskopların, havalandırmaların yeri yaklaşıktır.
- Lançerler yatay ve sadeleştirilmiş kapalı tüp olarak yapıldı; kafes kollar üçgen oyuklarla gösterildi.
- Avadanlıkların biçimi ve dizilişi, rampa kapısı ve pervaneler sadeleştirildi.
- Kamuflaj lekeleri birebir değildir.
- Alt tekne ve palet iç yüzü basittir. Palet arkasındaki dikmeler köprüleri kısaltmak için eklendi.
- Firma logosu, yazı, plaka ve bayrak konmadı.

## Yeniden üretme

`kaplan_sta.py` (manifold3d, numpy) STL'leri, `kaplan_sta_blender.py` renkli modelleri, `.blend` dosyasını ve renderları üretir.

```
python kaplan_sta.py
blender --background --factory-startup --python kaplan_sta_blender.py -- .
```

## Fotoğraf kaynakları

Yalnız bakmak için kullanıldı.

- [TURDEF, teslimat haberi](https://turdef.com/article/kaplan-sta-anti-tank-vehicles-are-delivered-to-taf)
- [FNSS galeri](https://www.fnss.com.tr/uploads/images/media/gallery/1620073439_kaplan-sta-07.jpg)
- [DefenceTurk, 2020 teslimatı](https://www.defenceturk.net/wp-content/uploads/2020/07/fnss-kaplan-sta-silah-taşıyıcı-araç.jpg)
- [Turkish Defence Agency (arkadan)](https://tdefenceagency.com/wp-content/uploads/2020/11/kaplan-sta-09-1024x684.jpg)
- [SavunmaSanayiST](https://www.savunmasanayist.com/wp-content/uploads/2020/07/KAPLAN.jpg)
- [C4Defence bilgi görseli](https://www.c4defence.com/wp-content/uploads/2018/04/9d1e2bbf-675d-41d5-8a56-ca029d50103f-700x375.jpg)

## Lisans

Kod MIT (`LICENSE`), modeller ve görseller CC BY 4.0 (`LICENSE-MODELS`).
