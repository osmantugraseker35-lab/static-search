# Bayraktar TB2 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

Baykar Bayraktar TB2 insansız hava aracının 1:70 ölçekli durağan sergi maketi. Resmî ürün değildir, hobi amaçlı çizilmiştir. Yalnız dış görünüşü gösterir. Henüz basılıp denenmedi.

Kanat askıları boştur. Maket standda üç tekerleğinin üstünde durur.

![genel](render_34_on.png)
![stand](render_stand.png)
![burun](render_yakin_1.png)
![kuyruk](render_yakin_2.png)

## Ölçü

| | Gerçek | Maket |
|---|---|---|
| Açıklık | 12 m | 171 mm |
| Boy (sonda hariç) | 6,5 m | 93 mm (sondayla 107 mm) |
| Yükseklik | 2,2 m | 32 mm |

Stand 88 x 52 x 8 mm.

## Ayrıntılar

Baskıda çıkanlar: sivri burun ve burun üst kapağı, sırt çizgileri ve hava girişi, yan kapaklar ve noktalar, motor kaportası, yan silindir kapakları ve panjurları, egzoz, burun altı mantar antenler, burun yanı düz antenler, sırt ve karın antenleri, koyu mercekli kamera küresi, burun sondası, flap ve kanatçık ayrımları, kanat kapakları, menteşe ve eyleyici kaportaları, dört boş askı, kanat ucu ışığı, ikiz kuyruk kirişi, ters V kuyruk, dümen menteşe hattı ve iç kapakçıkları, iki palalı itici pervane, burun takımı (makas, jant) ve yaylı ana takım.

Yalnız renkli dosyalarda (OBJ/GLB): bayraklar, motor kaportası kokardı, açık gri gövde rengi, kirişlerdeki kırmızı bantlar, "DİKKAT PERVANE / DANGER PROPELLER" ve "BAYRAKTAR TB2" yazıları (harf 1-1,3 mm, baskıda çıkmaz), pala uçları, lastikler, koyu parlak kamera camı. Ana yüzey rengi renderda yaklaşık sRGB 190/193/198'dir.

## Parçalar

| Dosya (renksiz_STL) | Parça | Tablaya gelen yüz |
|---|---|---|
| 1_govde_ust | gövde üstü, kanat kökleri, kirişler | kesim yüzü |
| 2_govde_alt | gövde altı, kamera küresi | kesim yüzü (ters) |
| 3_kanat_sol, 4_kanat_sag | dış kanatlar | ek yüzü (dik durur) |
| 5_kuyruk | ters V kuyruk, tek parça | firar kenarı |
| 6_pervane | pervane | ön yüz |
| 7_burun_takimi | burun iniş takımı | yan yüz |
| 8_ana_takim | ana takım dikmesi, tek parça | düz yüz |
| 9_ana_tekerler | iki aynı tekerlek (dış yüz kapalı, yuva kör) | dış yüz |
| 10_pimler_sonda | 2 gövde kaması, pervane mili, burun sondası | yan yüz |
| 11_stand_tabani | taban | alt yüz |

Parçalar STL içinde baskı yönünde durur, döndürmeyin. Hepsi 180 x 180 x 180 mm tablaya sığar.

## Baskı

- FDM, 0,4 mm nozül, 0,12 mm katman, 3 duvar, destek yok.
- 1_govde_ust ve 2_govde_alt %100 dolgu. Yoksa ağırlık merkezi geriye kayıp maket kuyruğuna oturabilir.
- Kanatlar dik basılır (66 mm yüksek, en kalın yeri 3,6 mm). En az 5 mm brim ve yavaş dış duvar (20-30 mm/s).
- Pervane, takımlar, tekerlekler ve pimlerde brim kullanın.
- İnce duvar algılama açık olsun. Firar kenarlarında, kesim yüzünün keskin kenarlarında ve bazı panel çizgisi diplerinde kalınlık 0,4 mm'nin altına iner.

## Geçmeler

Her yanda 0,13 mm boşluk vardır. Yuva çevresinde cidar en az 0,6 mm'dir. Sıkı gelirse pimi hafifçe zımparalayın.

- Gövde kamaları ve pervane milinin bir köşesi çentiklidir. Ön kama dar ve yüksek, arka kama geniş ve alçaktır; birbirinin yuvasına girmez.
- Sol kanatta iki pim, sağ kanatta tek geniş çentikli pim vardır. Kanat karşı tarafa ya da baş aşağı oturmaz.
- Kuyruk dillerinin ön ucunda çentik vardır.
- Burun ve ana takım pimleri farklı ölçüdedir.
- İki tekerlek aynıdır, kapalı yüz dışa gelir.

## Montaj

1. Gövde altının yuvalarına iki kamayı takın (çentik, yuvadaki çentiğe gelecek), gövde üstünü kapatıp yapıştırın.
2. Burun sondasını burun ucuna takın.
3. Pervane milini motor arkasına takın, pervaneyi geçirin.
4. Kuyruğu kirişlerin üstünden dik indirin, menteşe çizgili dış yüz dışa, dillerin çentikli ucu öne.
5. Kanatları gövdedeki pimlere yandan itip yapıştırın.
6. Burun takımını (makas geride) ve ana takım dikmesini gövde altına yapıştırın.
7. Tekerlekleri dingillere geçirin.
8. Uçağı tabana indirin, tekerlekler üç yuvaya otursun.

![parçalar](render_parcalar.png)
![geçmeler](render_montaj.png)

## Tahminler ve sapmalar

- Resmî ölçülerden açıklık ve boy Baykar tanıtım panosundan, yükseklik ikincil kaynaklardan alındı. Gövde kesitleri, kanat veteri, kuyruk ve takım yerleri Commons'taki üç görünüş çiziminden göz kararı oranlandı. Çizim resmî değildir.
- Ana tekerlekler maket kuyruğuna oturmasın diye gerçeğinden yaklaşık 4 mm geridedir. Hesaba göre ağırlık merkezi ana tekerlerin 3 mm önünde, burun tekerine yükün %10'u biner.
- Basılabilsin diye kirişler, tekerlekler, takım dikmeleri, askılar ve sonda ölçeğinden kalındır. Kanat dihedrali 4 derece alındı.
- Askıların yeri, antenler, kapaklar ve menteşe kaportaları yaklaşıktır.
- Motor kaportası kokardının yeri pist fotoğrafından. Kanat kokardı fotoğrafla doğrulanamadığı için konmadı.
- Firma logosu konmadı.

## Kaynaklar

- https://commons.wikimedia.org/wiki/File:Bayraktar-TB2-draw.svg
- https://commons.wikimedia.org/wiki/File:Bayraktar_TB2_Runway.jpg
- https://commons.wikimedia.org/wiki/File:Baykar_Bayraktar_TB2_TEKNOFEST_2022.jpg
- https://commons.wikimedia.org/wiki/File:Bayraktar_TB2_S-%C4%B0HA,_Teknofest_2019.jpg
- https://commons.wikimedia.org/wiki/File:Bayraktar_TB2_S-IHA_TurkishArmy_Teknofest2021_(2).jpg (ölçü panosu)
- https://www.Wikipedia.org/wiki/Bayraktar_TB2

Görseller yalnız ekranda bakıldı, indirilmedi.

## Yeniden üretme

    python tb2.py .
    blender --background --factory-startup --python tb2_blender.py -- .

Python için `manifold3d` ve `numpy` gerekir. Yazılar Windows'taki Arial Bold'dan alınır.

## Lisans

Kod MIT (LICENSE), modeller ve görseller CC BY 4.0 (LICENSE-MODELS).
