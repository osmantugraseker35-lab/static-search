# Nurol Makina Ejder Yalçın 4x4 – 1:36 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

> **Uyarı:** Resmi olmayan bir hobi maketidir. Nurol Makina, SSB, MSB veya başka bir kurumla bağlantısı yoktur.
> Ayrıntılar kamuya açık fotoğraflardan göz kararı oranlanmıştır; teknik referans değildir.

Aracın yalnız dış görünüşünü gösteren durağan sergi maketi. Henüz basılıp denenmedi.

![3/4 görünüm](render_34.png)

## Ölçüler (1:36)

| | Gerçek | Maket |
|---|---|---|
| Boy | 5420 mm | tampondan arka duvara 146 mm; stepne ile 158,2 |
| En | 2480 mm | çamurluklar 69 mm, en geniş yer 70,2 |
| Gövde yüksekliği | 2300 mm | tavan 63,5 mm; silah istasyonu ve antenle 85,2 |

Stand 173 x 86 mm.

## Parçalar

| STL | Parça | Adet | Baskı yönü | Renk |
|---|---|---|---|---|
| `1_alt_sase` | alt gövde, çamurluklar, sandıklar, tampon | 1 | **ters**, üst düz yüzü tablada | kum, siyah |
| `2_ust_govde` | kabin, kaput, tavan, aynalar | 1 | alt yüzü tablada | kum, camlar koyu |
| `3_teker_5adet` | teker (4 yol tekeri + stepne) | **5** | dış yüzü tablada, pim yukarı | lastik siyah, jant koyu |
| `4_kule` | silah istasyonu | 1 | tabanı tablada | kum |
| `5_namlu` | namlu | 1 | yatık | siyah |
| `6_kama` | alt ve üst gövde arasındaki D kesitli kama | 1 | düz yüzü tablada | görünmez |
| `7_stand` | stand | 1 | alt yüzü tablada | antrasit, yazı beyaz |

## Baskı

0,4 mm uç, 0,12 mm katman, 3 duvar, %15 dolgu, destek yok. Her parça 180 x 180 mm tablaya sığar.

- Antenler 1,5 mm, ayna kolları 1,6 mm, tutamaklar 1,2 mm kalınlıktadır; temizlerken dikkat.
- Namlu çok küçüktür (16,8 x 2,2 x 1,8 mm), kenarlık ekleyin.
- Tekerin jant çanağı tabla tarafındadır (1,6 mm). 4 mm'lik halka, tabladan çıkan 8 bijonun desteğiyle köprü olarak basılır.
- `renksiz_STL` tek renk baskı içindir. Renkler `renkli_OBJ` ve `renkli_GLB` dosyalarındadır.

## Geçmeler

Her yanda boşluk 0,13 mm, ağızlar pahlı.

| Birleşme | Pim | Giriş |
|---|---|---|
| Alt gövde – üst gövde | ayrı D kama (8 mm çap) | her yarıda 4,2 mm |
| Teker – dingil (4) | D, 4,8 mm, eksenden 1,15 mm kaçık | 4,5 mm |
| Stepne – arka duvar | teker pimiyle aynı | 4,5 mm |
| Kule – tavan | D, 6 mm | 4,5 mm |
| Namlu – kule | dik yamuk kesit | 3,8 mm |

![montaj kesitleri](render_montaj.png)

## Montaj sırası

1. D kamayı alt gövdeye takın, üst gövdeyi üstüne oturtun. Kamanın iki ucu aynıdır.
2. Dört tekeri dingillere takın, pimdeki düzlük üstte kalır.
3. Stepneyi arka duvara takın.
4. Namluyu kuleye, kuleyi tavandaki pime oturtun.
5. Maketi standdaki teker yuvalarına oturtun (yapıştırmayın).

![parçalar](render_parcalar.png)

| ![ön yakın plan](render_detay_on.png) | ![yan yakın plan](render_detay_yan.png) |
|---|---|

## Tahminler ve sadeleştirmeler

- Üstten fotoğraf bulunamadı: tavan kapakları, kutu, lambalar ve rayların yeri tahmindir.
- Düz arkadan fotoğraf bulunamadı: arka kapı, pencere, lambalar, çeki donanımı ve stepnenin sağa kaçıklığı tahmindir.
- Yan ve ön oranlar ağırlıkla Macar ordusundaki Gidran (Ejder Yalçın temelli) fotoğraflarından alındı.
- Ön cam tel kafesi cam görünsün diye konmadı. Zincir bloklar halinde, ızgara çıtaları gerçeğinden kalındır.
- Silah istasyonu genel dış biçimiyle, sadeleştirilmiş modellendi. Araca göre değişen bir donanımdır.
- Alt yüz ve süspansiyon sadeleştirildi. Araç üstünde yazı, bayrak ve logo yoktur.

## Dosyalar ve yeniden üretme

```
python ejder_yalcin.py
blender --background --factory-startup --python ejder_yalcin_blender.py -- .
```

`ortak.py` geçme, yazı, stand ve dışa aktarma yardımcılarıdır (manifold3d, numpy, fontTools, Arial Bold).

## Kaynaklar

Yalnız bakmak için kullanıldı, klasörde yoktur.

- [Nurol Makina: Ejder Yalçın 4x4](https://www.nurolmakina.com.tr/en/products/ejder-yalcin-4x4): ürün sayfası ve galeri
- [Wikipedia: Nurol Ejder](https://en.wikipedia.org/wiki/Nurol_Ejder): yuvarlatılmış boy 5,4 m, en 2,5 m, yükseklik 2,3 m
- Arama sonuçlarındaki özet: 5,42 x 2,48 x 2,30 m (Army Recognition vb.; sayfa açılıp doğrulanmadı)
- [Commons: Nurol Ejder 4×4](https://commons.wikimedia.org/wiki/Category:Nurol_Ejder_4%C3%974): yan, ön ve 3/4 fotoğraflar

## Lisans

Kod MIT (`LICENSE`), modeller ve görseller CC BY 4.0 (`LICENSE-MODELS`).
