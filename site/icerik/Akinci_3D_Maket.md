# Bayraktar AKINCI 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

Bayraktar AKINCI insansız hava aracının 1:100 ölçekli durağan sergi maketi. Resmî ürün değildir, Baykar ile bir ilgisi yoktur, hobi amaçlı çizilmiştir. Yalnız dış görünüşü gösterir. Henüz basılıp denenmedi.

Boyama Jandarma'nın J-61 kuyruk numaralı uçağının havada çekilmiş fotoğrafına göredir.

![genel](render_34_on.png)
![stand](render_stand.png)
![yan](render_yan.png)
![kuyruk](render_yakin_2.png)

## Hizmette olduğunun kaynağı

İlk AKINCI'lar 29 Ağustos 2021'de Çorlu'daki törenle envantere girdi.

- https://armyrecognition.com/news/aerospace-news/2021/bayraktar-akinci-ucav-officially-enters-turkish-inventory

## Sürüm ve pervane

Pervane 5 palalı. Fotoğraflarda sayılıyor, Wikipedia da aynısını yazıyor.

Maket B/C tipi motor kaportasıyla çizildi: kaportanın iki yanında, pervanenin hemen arkasında birer egzoz borusu var (J-61 ve Le Bourget 2025'teki PT-10 fotoğrafları). Teknofest 2021'deki S1 numaralı A tipi uçakta bu borular görünmüyor. Borular PT6 motorlu B ve C'ye uyuyor, B ile C'yi ise dışarıdan ayıracak bir fark bulamadım. Bu bir çıkarımdır; J-61'in sürümünü yazan bir kaynak görmedim.

## Ayrıntılar

Baskıda çıkanlar (STL):

- Gövde silueti, üstteki anten kubbesi, burun altındaki uzun kapak, burun ve karın antenleri
- Karnın ortasındaki elektro-optik küre, kuyruk altındaki damla biçimli anten
- Tek dikey kuyruk (üstte ileri uzanan boru, hücum kenarı tepesinde bir ve iki yanda üçer küçük kapsül, firar kenarında iki tel), aşağı eğik yatay kuyruk
- Kanat kökünde gövdeye geçiş dolgusu
- Flap, kanatçık, irtifa ve istikamet dümeni çizgileri (kanatta altta da), gövde panel çizgileri
- Arka gövde yanlarındaki servis kapakları, kanat ve yatay kuyruk altındaki ince kapak izleri
- Kaporta yanlarındaki üçgen hava girişi ve panel halkaları
- Kanadın hemen arkasında gövdenin iki yanındaki kemerli yuvarlak ağız (0,9 mm oyuk)
- Dış kanadın yukarı kıvrılıp sivrilen uçları, motor kaportaları, yan egzozlar, çene hava ağzı
- Kanat altında her yanda 4 boş askı (toplam 8)
- Burun ve ana iniş takımı
- Dikey kuyruğun iki yanında 0,3 mm oyuk J-61 (harf yüksekliği 2,2 mm, çizgiler en az 0,4 mm)

Yalnız renkli dosyalarda (OBJ/GLB):

- Al bayrak, J-61, kokartlar, pervane uyarı çizgisi
- Kanat, yatay ve dikey kuyruk hücum kenarlarındaki siyah şeritler, gövde ağzının koyu içi
- Siyah palalar ve beyaz uç bantları, bronz egzozlar

Firma ve ürün logoları yapılmadı.

## Ölçü

Açıklık 199,2 mm, boy 122 mm, tekerlekten kuyruk ucuna 41 mm. Gerçek ölçüler 20 m, 12,2 m ve 4,1 m (https://baykartech.com/en/uav/bayraktar-akinci/). Stand tabanı 96 x 60 mm; maket üç tekerleğiyle tabandaki 0,6 mm yuvalara oturur. Standla toplam yükseklik yaklaşık 49 mm.

## Parçalar

| Dosya (renksiz_STL) | Parça | Tablaya gelen yüz |
|---|---|---|
| 1_govde_sol | sol gövde yarısı (yarım kuyruklarla) | kesim yüzü |
| 2_govde_sag | sağ gövde yarısı (yarım kuyruklarla) | kesim yüzü |
| 3_kanat_sol | sol kanat | alt yüz |
| 4_kanat_sag | sağ kanat | alt yüz |
| 5_motor_aski_sol | sol kaporta altı ve askılar, tek parça | üst yüz |
| 6_motor_aski_sag | sağ kaporta altı ve askılar, tek parça | üst yüz |
| 7_kanat_uclari | sol ve sağ kıvrık kanat ucu | kanatla birleşen kesim yüzü (dik dururlar) |
| 8_kucuk_parcalar | iki pervane, iki gövde kaması, iki pervane mili | düz yüz |
| 9_inis_takimi | ana takım (köprü halinde) ve burun takımı | tekerlek altı / yan yüz |
| 10_stand | tekerlek yuvalı taban | alt yüz |

10 dosya, 17 cisim. Parçalar STL içinde baskı yönünde durur, döndürmeyin. En uzun parça 122 mm; A1 mini ve Ender-3 V3 SE tablasına sığar.

## Baskı

- FDM, 0,4 mm nozül, 0,12 mm katman, %15 dolgu, destek yok.
- İnce duvar algılama (ya da Arachne) açık olsun. Çizgiler 0,4 mm.
- 7_kanat_uclari, 8_kucuk_parcalar ve 9_inis_takimi için kenar eteği (brim) kullanın. Kanat uçları 34 mm yüksekliğinde ince parçalar, yavaş basın. Ana takım iki tekerleğin düz tabanında dik basılır.
- Gövde yarılarında kuyruk yüzeyleri dik ve ince basılır; dış duvarı yavaş basın, parça soğumaya vakit bulsun.
- Kanat altındaki 0,65 mm derinlikteki yuvanın tavanı köprü olarak basılır.

## Denge

Uzun kuyruk ve geride kalan kanat yüzünden ağırlık merkezi ana tekerleklerin arkasında kalır. Bu yüzden iniş takımı pimlerini gövdeye, üç tekerleği de tabandaki yuvalarına yapıştırın. Yapıştırılınca maket ağırlık koymadan durur; hesaba göre yükü bacaklar taşır.

Ağırlık haznesi isteğe bağlıdır. Gövde yarılarının burnunda kapalı bir boşluk vardır (iki yarıda toplam yaklaşık 0,97 cm3). Küçük çelik bilyeyle yaklaşık 4,5 g alır; somun ya da vida daha az sığar. Tekerlekleri yapıştırmadan durdurmak için en az 6 g gerekir ve 6 g çelik bu hazneye sığmaz. Onun için tekerlekleri her durumda yapıştırın; hazneye koyduğunuz ağırlık yalnız bacaklardaki yükü azaltır.

Dolu PLA varsayımıyla (yaklaşık 20 g maket) ağırlık merkezi ana tekerleklerin 4,5 g ile 1,3 mm, 6 g ile 2,5 mm önünde kalır. %15 dolguyla basılırsa 4,5 g için pay yaklaşık 1,7 mm olur. Pay her durumda dardır. Bunlar hesaptır, basılıp denenmedi.

## Geçmeler

Pim ve yuvalarda boşluk her yanda 0,13 mm, ağızlar pahlı. Sıkı gelirse pimi hafifçe zımparalayın.

- Gövde kamaları: önde D kesitli, arkada köşesi pahlı kare.
- Kanat dilleri: solda tek geniş dil (9 mm), sağda iki dar dil (3,2 mm). Kanatlar yer değiştirmez.
- Kanat uçları: kanattaki 45 derecelik kesimin altından 3 mm'lik bir dil uzanır, uç üstten bu dile oturur ve yapıştırılır. Boşluk 0,13 mm. İki uç birbirinin aynasıdır, karıştırmayın.
- Kaporta altı: kanat altındaki yuva parçanın dış hattıyla aynıdır, sol ve sağ birbirine oturmaz. Yapıştırılır.
- Takımlar: köşesi pahlı dikdörtgen.
- Stand: tekerlek yuvaları her yanda 0,13 mm boşluklu.

## Montaj

1. Sol gövde yarısına iki kamayı takın.
2. İsterseniz burundaki hazneye ağırlık koyup yapıştırın (Denge bölümü), sonra sağ yarıyı kapatıp yapıştırın.
3. Kanat dillerini gövde yanlarındaki yuvalara itin.
4. Kanat uçlarını dillerin üstüne oturtup yapıştırın. Dil oluğu alta gelir, uç yukarı kıvrılır. Alt yüzdeki harf L ise sol, R ise sağ kanattır. 7_kanat_uclari.stl içinde Y değeri küçük olan (dilimleyicide öndeki) cisim sağ uçtur.
5. Kaporta altlarını kanatların altındaki yuvalara yapıştırın.
6. Pervane millerini kaportalara, pervaneleri millere birer damla yapıştırıcıyla takın.
7. İniş takımlarını alttan yuvalarına itip pimlerini yapıştırın. Kaporta altlarından sonra takılır, yoksa kaporta tekerleğe takılır.
8. Üç tekerleği tabandaki yuvalarına oturtup yapıştırın.

![parçalar](render_parcalar.png)
![geçmeler](render_montaj.png)

## Emin olunmayanlar

- Uçağın sürümü (yukarıda). J-61'in Jandarma uçağı olduğu kuyruk harfinden çıkarımdır.
- Elektro-optik küre burnun altında değil, karnın ortasında, kanadın arkasında. Baktığım fotoğraflarda burun altında küre yok, yalnız uzun bir kapak ve küçük borular var.
- Kanat planı ve gövde genişliği için düzgün bir üstten fotoğraf bulamadım. Plan, havadan çekilmiş eğik fotoğraflardan ve üçüncü taraf bir çizim görüntüsünden oranlandı.
- Askıların açıklık boyunca yerleri ve biçimi yaklaşıktır.
- Pervane çapı (21 mm, gerçekte yaklaşık 2,1 m) yan fotoğraftan ölçüldü.
- İniş takımı gerçekte katlanır; maket takımları açık, tekerlekleri üstünde durur.
- Kokartın yalnız sol kanat üstünde ve gövde yanlarında olanları yapıldı. Kanat altındakiler okunmadığı için yok.
- Kanat altındaki küçük flap taşıyıcı kaportaları, ince statik boşaltıcılar ve yazılı uyarılar yok.
- Kanadın gerçekteki burulması bu ölçekte modellenmedi; bükümlü görünüş plan biçimi, 2 derece dihedral ve kıvrık uçlarla verildi. Uç yükselişi yaklaşık 0,65 m alındı; eğik fotoğraflardan göz kararı oranlandı. Kapak ve kapak izlerinin yerleri de yaklaşıktır.

## Yeniden üretme

    python akinci.py .
    blender --background --factory-startup --python akinci_blender.py -- .

Python için `manifold3d` ve `numpy` gerekir. Yazılar Windows'taki Arial Bold'dan alınır.

## Fotoğraf kaynakları

- https://commons.wikimedia.org: "Bayraktar Akıncı in Azerbaijani Air Force 1-5", "Bayraktar Akıncı TurkishArmy Teknofest2021 (1-3)", "Arrière d'un drone akinci au Bourget 2025" ve aynı seri, "Baykar Akinci.jpg"
- https://baykartech.com/en/uav/bayraktar-akinci/ sayfasındaki uçuş ve pist fotoğrafları (J-61, PT-7)
- https://en.wikipedia.org/wiki/Bayraktar_Ak%C4%B1nc%C4%B1

## Lisans

Kod MIT (LICENSE), modeller ve görseller CC BY 4.0 (LICENSE-MODELS).
