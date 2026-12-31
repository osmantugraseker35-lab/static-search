# KORKUT silah sistemi aracı: 1:50 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

> **Uyarı:** Resmi olmayan bir hobi maketidir. SSB, ASELSAN, FNSS, Türk Silahlı Kuvvetleri veya başka bir kurumla bağlantısı yoktur.
> Ölçüler ve ayrıntılar kamuya açık sayfa ve fotoğraflardan çıkarılmıştır; teknik referans olarak kullanılmamalıdır.

KORKUT kundağı motorlu alçak irtifa hava savunma sisteminin paletli Silah Sistemi Aracı (SSA). Durağan, yalnız dış görünüş.
Kule, namlular ve kule üstündeki takip radarı ile kamera başlığı ayrı parçadır; kule ve başlık döner.

![3/4 görünüm](render_34.png)

## Hizmette olduğunun kaynağı

[AA, 12 Kasım 2019: Türk Silahlı Kuvvetlerine 10 yeni Korkut teslimatı](https://www.aa.com.tr/tr/ekonomi/turk-silahli-kuvvetlerine-10-yeni-korkut-teslimati/1642523).

Sonradan tanıtılan tekerlekli, gemi üstü ve AESA radarlı 140/35 sürümleri modellenmedi.

## Ölçüler (1:50)

Parçalar A1 mini tablasına sığdığı için 1:72 yerine 1:50 seçildi; bu ölçekte civatalar, periskoplar ve palet baklaları basılabiliyor.

Boy, en ve gövde tavanı ikincil kaynaktandır ([Wikipedia, FNSS ACV-30](https://en.wikipedia.org/wiki/FNSS_ACV-30)). Kalanı fotoğraflardan oranlanmıştır.

| | Gerçek (yaklaşık) | Maket |
|---|---|---|
| Boy (namlu hariç) | 7,1 m | 142,8 mm |
| En (etekler arası) | 3,7 m | 74,3 mm |
| Gövde tavanı | 2,2 m | 44 mm |
| Kule tavanı | 3,3 m | 66 mm |
| Kamera başlığının üstü | 4,3 m | 85 mm |
| Namlu ağzı (36° yükselişte) | 5,5 m | 110 mm |
| Yol tekeri çapı | 0,68 m | 13,6 mm |

Stand 158 x 98 mm.

## Parçalar

| STL | Parça | Baskı yönü |
|---|---|---|
| `1_alt_govde` | paletler arasındaki alt tekne, alt ön sac | alt yüzü tablada |
| `2_palet_sol` | sol palet, 6 yol tekeri, cer dişlisi, avara | dış yüzü tablada, pimler yukarı |
| `3_palet_sag` | sağ palet | aynı |
| `4_ust_govde` | üst gövde, motor kapağı, kapaklar, arka sandıklar | alt yüzü tablada |
| `5_etek_sol` | sol yan etek zırhı | dış yüzü tablada, pimler yukarı |
| `6_etek_sag` | sağ yan etek zırhı | aynı |
| `7_kule` | kule, sis havanları, anten | dik, tabanı tablada |
| `8_namlu` | namlu kirişi ve çift 35 mm namlu | yatık, kirişin düz alt yüzü tablada |
| `9_sensor` | takip radarı ve kamera başlığı | dik, tabanı tablada |
| `10_stand` | stand | alt yüzü tablada |

`renksiz_STL` tek renk baskı içindir. Üç renkli kamuflaj ve ayrıntı renkleri `renkli_OBJ` ve `renkli_GLB` dosyalarındadır.

## Baskı

0,4 mm uç, 0,12 mm katman, %15 dolgu, destek yok. OrcaSlicer ile A1 mini ve Ender-3 V3 SE profillerinde (2 duvar) on parçanın hepsi hata ve "floating" uyarısı olmadan dilimlendi.
A1 mini tahmini toplam yaklaşık 9,5 saat ve 195 g (stand dahil).

Yuva tavanları, teker arkasındaki palet gövdesi ve namlu kirişinin kafes gözleri kısa köprülerle basılır.
Anten, aynalar ve namlu uçları incedir; sökerken dikkat edin.

## Geçmeler

Bütün geçmelerde her yanda 0,13 mm boşluk vardır, ağızlar pahlıdır.

| Birleşme | Pim | Giriş |
|---|---|---|
| Paletler, alt tekneye yandan | arkada D, önde dikdörtgen | 4,5 mm |
| Üst gövde, alt tekneye üstten | arkada D, önde dikdörtgen | 4,5 mm |
| Etekler, üst gövdeye yandan | arkada D, önde 7 mm aşağıda dikdörtgen | 3 mm |
| Kule, gövdeye üstten | yuvarlak mil (döner, 360°) | 4,5 mm |
| Namlu, kuleye eğik üstten | dikdörtgen | 4 mm |
| Kamera ve radar başlığı, kuleye üstten | yuvarlak (döner) | 4 mm |

![montaj kesitleri](render_montaj.png)

## Montaj sırası

Her adımda, o an takılı parçalarla takma yolu boyunca kesişim olmadığı betikle ölçüldü.

Yapıştırılacaklar: paletler, üst gövde, etekler ve namlu pimleri. Yapıştırılmayacaklar: kule ve radar/kamera başlığı (dönerler), stand.

1. Sol ve sağ paleti alt tekneye yandan takın. D pim arkada kalır.
2. Üst gövdeyi alt teknenin pimlerine üstten oturtun.
3. Etekleri yanlardan bastırın. Sol ve sağ birbirinin yerine girmez, etek ters de oturmaz.
4. Kuleyi milin üstüne koyun.
5. Namluyu kuledeki beşiğe, yüzeye dik (yukarı ve biraz geriye) indirin.
6. Radar ve kamera başlığını kulenin arkasındaki pime oturtun.
7. Maketi standa koyun; paletler yuvalarına girer.

![parçalar](render_parcalar.png)

| ![ön yakın plan](render_detay_on.png) | ![üst yakın plan](render_detay_ust.png) |
|---|---|

| ![ön](render_on.png) | ![arka](render_arka.png) |
|---|---|

![yan](render_yan.png)

![üst](render_ust.png)

![stand](render_stand.png)

## Emin olunmayanlar

- Ölçüler resmi değildir. Toplam yükseklik için bulunan 3,62 m değeri zayıf bir kaynaktandır ve neyi kapsadığı belli değildir; makette kule tavanı 3,3 m, kamera başlığı 4,3 m çıkar. Başlık ve kule boyu eğik fotoğraflardan oranlandı.
- Tavanın yakından ve tam üstten fotoğrafı bulunamadı. Sürücü ve diğer kapakların, periskopların, arka tavan kapaklarının yeri yaklaşıktır.
- Arka yüz fotoğrafları yeşil boyalı sergi aracındandır. Sandıkların, rampa kapısının ve alttaki yuvarlak ağızların ölçüsü yaklaşıktır.
- Kamuflaj lekeleri fotoğraftaki üç renge (yeşil, kahverengi, koyu gri) göredir, leke biçimleri birebir değildir.
- Namlu yükselişi 36° sabittir. Kafes gözlerinin sayısı ve biçimi sadeleştirildi.
- Gövde altı, palet iç yüzü ve süspansiyon basittir.
- Bilerek konmayanlar: firma ve ürün logoları, yazılar, plaka, bayrak, kablolar.

## Dosyalar ve yeniden üretme

`korkut.py` (manifold3d, numpy, fontTools; yazı için Windows'taki Arial Bold) STL'leri, `korkut_blender.py` renkli modelleri, `korkut.blend` dosyasını ve renderları üretir. `ortak.py` geçme, yazı, stand ve dışa aktarma yardımcılarıdır.

```
python korkut.py
blender --background --factory-startup --python korkut_blender.py -- .
```

## Fotoğraf kaynakları

Yalnız bakmak için kullanıldı, klasörde yoktur.

- [IQPC, seri üretim haberi (sağ ön 3/4, kule ve yürüyen aksam)](https://eco-cdn.iqpc.com/gmedia/externalresizes/panopoly_image_original_9f2570caaa94e395fbecb726aa6e94eb.jpg)
- [SavunmaSanayiST (kamuflajlı araç, ön 3/4)](https://www.savunmasanayist.com/wp-content/uploads/2018/11/KORKUT_3.jpg)
- [DefenceTurk, 2024 teslimatı (yandan üç araç)](https://www.defenceturk.net/wp-content/uploads/2024/09/Ekran-goruntusu-2024-09-12-150758.png)
- [DefenceTurk, 2019 (sergide kamuflajlı araç)](https://www.defenceturk.net/wp-content/uploads/2019/05/aselsan-korkut.jpg)
- [Army Recognition (sağ yan)](https://www.armyrecognition.com/images/stories/europe/turkey/artillery/korkut_35mm/pictures/Korkut_35mm_twin-cannon_gun_system_tracked_armored_vehicle_Turkey_Turkish_army_defense_industry_006.jpg)
- [Army Recognition (arka)](https://www.armyrecognition.com/images/stories/europe/turkey/artillery/korkut_35mm/pictures/Korkut_35mm_twin-cannon_gun_system_tracked_armored_vehicle_Turkey_Turkish_army_defense_industry_003.jpg)
- [Army Recognition (ön)](https://www.armyrecognition.com/images/stories/europe/turkey/artillery/korkut_35mm/pictures/Korkut_35mm_twin-cannon_gun_system_tracked_armored_vehicle_Turkey_Turkish_army_defense_industry_008.jpg)
- [millisavunma (arazide ön 3/4)](https://www.millisavunma.com/wp-content/uploads/2016/05/korkut1.jpg)

## Lisans

Kod MIT (`LICENSE`), modeller ve görseller CC BY 4.0 (`LICENSE-MODELS`).
