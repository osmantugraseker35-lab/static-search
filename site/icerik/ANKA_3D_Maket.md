# ANKA 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

TUSAŞ ANKA-S insansız hava aracının 1:100 ölçekli durağan sergi maketi. Resmî ürün değildir, hobi amaçlı çizilmiştir. Yalnız dış görünüşü gösterir. Henüz basılıp denenmedi.

Boyama ve numara, Wikimedia Commons'taki uçuş fotoğrafındaki 016 numaralı uçağa göredir. Askılar boştur.

![genel](render_34_on.png)
![stand](render_stand.png)

## Ölçü

| | Gerçek (TUSAŞ) | Maket |
|---|---|---|
| Kanat açıklığı | 17,5 m | 175 mm |
| Boy | 8,6 m | 88,4 mm (burun çubuğu ve pervane göbeği dahil) |
| Yükseklik | 3,25 m | 32,9 mm (kuyruk uç anteni dahil) |

Stand tabanı 72 x 38 x 7,5 mm.

## Parçalar

| Dosya (renksiz_STL) | Parça | Tablaya gelen yüz |
|---|---|---|
| 1_govde_sol | sol gövde yarısı | kesim yüzü |
| 2_govde_sag | sağ gövde yarısı, burun takımı üstünde | kesim yüzü |
| 3_kanat | kanat, tek parça | alt yüz |
| 4_kuyruk_sol, 5_kuyruk_sag | V kuyruk yüzeyleri | iç yüz |
| 6_pervane | 3 palalı itici pervane | göbeğin ön yüzü |
| 7_askilar | iki boş askı (aynı parça) | gömülen düz yüz |
| 8_ana_takim | iki ana dikme, tek parça | yan yüz |
| 9_tekerler | iki ana teker (aynı parça) | dış yüz |
| 10_stand | taban ve ayak | alt yüz |
| 11_govde_kamalari | ön ve arka gövde kaması | yan yüz |

Parçalar STL içinde baskı yönünde durur, döndürmeyin. Askı, teker ve kama dosyalarında iki cisim vardır.

## Baskı

- FDM, 0,4 mm nozül, 0,12 mm katman, 3 duvar, %15 dolgu, destek yok.
- Kanat 175 x 15,5 mm. 180 mm tablaya düz koyunca kenarda 2,5 mm kalır. Dilimleyicide 45 derece çevirin: 128 x 128 mm yer kaplar, her yanda 26 mm etek (brim) payı kalır.
- Pervane, askı, teker, kama ve ana takım küçüktür, etek kullanın (brim 3-5 mm).
- İnce duvar algılama açık olsun: panel çizgileri 0,4 mm, pala ve antenler 1-1,3 mm.
- Gövdede stand yuvasının tavanı ve kanat altında askı yuvaları kısa köprüdür (en çok 5 mm civarı).

## Geçmeler

Her yanda 0,13 mm boşluk var.

| Yer | Biçim |
|---|---|
| Gövde yarıları | iki kama: öndeki yatık 3,2 x 1,8 mm, arkadaki dik 2,2 x 2,6 mm |
| Gövde - kanat | iki yassı dil, öndeki uzun ve köşesi pahlı |
| Kuyruklar | gövdedeki kaideye giren L biçimli yassı dil (ön yarı 3 mm, arka yarı 1,6 mm); solda uzun ve 1,5 mm, sağda kısa ve 2 mm kalın |
| Pervane | arka yüzden çıkan 2,4 x 1,7 mm köşesi kırık pim |
| Ana takım | gövde altındaki yuvaya giren dil (iki yöne de aynı) |
| Tekerler | 2,0 x 1,7 mm aks |
| Askılar | kanat altındaki 0,9 mm derin yuva; ön ucu dar (2,4 mm), arkası geniş (4,4 mm) |
| Stand | ana takımın arkasında ayak ve gövdeye giren dil |

![geçmeler](render_montaj.png)

## Montaj sırası

1. İki kamayı sol gövdenin yuvalarına yapıştırın, sağ gövdeyi üstüne kapatın.
2. Ana takım dilini gövde altındaki yuvaya yapıştırın.
3. Tekerleri akslara takın, jant tarafı dışa.
4. Kanadı üstten iki dile oturtun.
5. Askıları kanadın altına yapıştırın, dar uç öne.
6. Kuyrukları kaidelere itin. Bayraklı yüz dışa ve aşağı bakar.
7. Pervaneyi arka pime takın.
8. Uçağı standa oturtun: ayaktaki dil gövdeye, tekerler yuvalarına.

Sıkı gelirse dili hafif zımparalayın. Bütün geçmeleri bir damla yapıştırıcıyla sabitleyin.

![parçalar](render_parcalar.png)

## Tahminler ve sadeleştirmeler

- Ölçülü üç görünüş çizimi bulunamadı. Gövde kesitleri, burun kamburu, kanat veteri (kökte 1,28 m, uçta 0,56 m), kuyruk açısı (yataydan 40 derece) ve ana takım açıklığı eğik fotoğraflardan göz kararı oranlandı.
- Kanatta dihedral yok, kalınlık basılabilsin diye biraz fazla.
- Pervane 3 palalı ve 1,72 m çaplı alındı.
- Kanat başına bir askı, yeri yaklaşık.
- Karın altındaki kubbe, arka anten, hava girişleri, panel çizgileri ve kapakların yeri sadeleştirildi.
- Kuyruk köklerindeki kaide, yuva çevresinde duvar kalsın diye gerçektekinden belirgin.
- Burun tekeri baskı için sağ yarıda, merkezden 0,85 mm kaçıktır. İniş takımı kapakları yapılmadı.
- Tekerler ve aks gerçeğe göre biraz kalın.
- 016 numarasının önündeki yıl rakamları fotoğrafta kanadın arkasında kaldığı için yazılmadı.
- Bayrak, kokart, numara ve TEHLİKE yazısı yalnız renkli dosyalardadır.
- Firma logosu yok.

## Yeniden üretme

    python anka.py .
    blender --background --factory-startup --python anka_blender.py -- .

Python için `manifold3d` ve `numpy` gerekir. Stand yazısı Windows'taki Arial Bold'dan alınır.

## Kaynaklar

Fotoğraflar yalnız bakmak için kullanıldı, klasörde yok.

- Ölçüler: https://tusas.com/en/products/uav/operative-strategic-uav-systems/anka
- https://commons.wikimedia.org/wiki/File:ANKA_TUSAS.jpg
- https://commons.wikimedia.org/wiki/File:TAI_ANKA-S.jpg
- https://commons.wikimedia.org/wiki/File:TAI_ANKA-B.jpg
- https://commons.wikimedia.org/wiki/File:FRBR_160716_TAI_ANKA_01.jpg
- https://commons.wikimedia.org/wiki/File:TAI_Anka_Teknofest2021_(1).jpg ve (3)

## Lisans

Kod MIT (LICENSE), modeller ve görseller CC BY 4.0 (LICENSE-MODELS).
