# Bayraktar TB3 3D baskı maketi

> **Baskı öncesi** · [Güncel parça ayarları ve 3MF dosyaları](BASKI.md). Aşağıdaki yön, destek veya kenarlık önerileri farklıysa güncel tabloyu kullanın.

Baykar Bayraktar TB3 insansız hava aracının 1:72 ölçekli durağan sergi maketi. Resmî ürün değildir, hobi amaçlı çizilmiştir. Yalnız dış görünüşü gösterir. Henüz basılıp denenmedi.

Kanatlar açık, askılar boştur. Maket standda üç tekerleğinin üstünde durur.

![genel](render_34_on.png)
![stand](render_stand.png)
![burun](render_yakin_1.png)
![kuyruk](render_yakin_2.png)

## Ayrıntılar

Baskıda çıkanlar (STL):

- Alt kenarında keskin bel çizgisi olan yayvan burun ve sırt kubbesi, motor kaportası ve hava ağzı, karın soğutucu kanalı
- Burun altında iki pencereli kamera küresi, kanatlı burun sondası, iki küçük algılayıcı
- Yanlarda tek ek yeri, çift mandal noktaları, burunda üç nokta, sol yanda küçük ızgara
- Sırtta iki enine ayrım çizgisi, motor kaportası birleşim yeri, sırt ve karın antenleri
- Katlanma yerinde oluk ve iki menteşe, flap ve kanatçık ayrımları, kanat altı menteşe kaportaları, boş askılar, kanat ucu kamera yuvaları
- İkiz kuyruk kirişi, ters V kuyruk, dümen menteşe hattı, iki yatay ayrım ve menteşe kulakları, iç yüzde eyleyici kapakları, kiriş altı küçük yüzgeçler, tepe anteni
- Kuyrukta 0,3 mm oyuk PT-4 numarası (harf yüksekliği 2,2 mm; okunsun diye ölçeğinden büyük)
- 3 palalı itici pervane (palaların arka yüzü eğimli)
- Üç tekerli iniş takımı: çift bacak, makas, göbekli jant

Yalnız renkli dosyalarda (OBJ/GLB):

- Bayrak, PT-4 numarasının rengi, kokartlar, kirişlerdeki kırmızı bantlar, kaporta birleşimindeki kırmızı şerit
- Kirişlerin dış yüzünde iki bant arasında "DİKKAT PERVANE / DANGER PROPELLER" yazısı (harf 1 mm, baskıda çıkmayacak kadar küçük)
- Kanat ve kuyruk hücum kenarlarındaki koyu şerit, pala ucu beyazı, lastikler, koyu kamera camı (kamera topunun kendisi gövde grisi)

## Ölçü

Açıklık yaklaşık 195 mm (gerçeği 14 m), burundan kiriş ucuna yaklaşık 117 mm (gerçeği 8,35 m, burun sondası hariç). Stand tabanı 92 x 58 x 8 mm. Tekerlekler tabandaki 0,6 mm derinliğinde üç yuvaya oturur; kamera topu tabandan 6,6 mm yukarıda kalır.

## Parçalar

| Dosya (renksiz_STL) | Parça | Tablaya gelen yüz |
|---|---|---|
| 1_govde_ust | gövde üstü, kanat kökleri, kuyruk kirişleri | kesim yüzü |
| 2_govde_alt | gövde altı, kamera küresi | kesim yüzü (ters) |
| 3_kanat_sol, 4_kanat_sag | dış kanatlar | katlanma yüzü (dik durur) |
| 5_kuyruk | ters V kuyruk, tek parça | firar kenarı |
| 6_pervane | 3 palalı pervane | ön yüz |
| 7_burun_takimi | burun iniş takımı | yan yüz |
| 8_ana_takim_sol, 9_ana_takim_sag | ana iniş takımları (ikisi aynıdır) | yan yüz |
| 10_pimler_sonda | 2 gövde kaması, pervane mili, burun sondası (tek dosyada dört cisim) | yan yüz |
| 11_stand_tabani | taban, üç tekerlek yuvası | alt yüz |

Parçalar STL içinde baskı yönünde durur, döndürmeyin.

## Baskı

- FDM, 0,4 mm nozül, 0,12 mm katman, 3 duvar, %15 dolgu, destek yok.
- 1_govde_ust ve 2_govde_alt parçalarını %100 dolguyla basın. Az dolguyla basılırsa ağırlık merkezi ana tekerleklerin üstüne kayar ve maket kuyruğuna oturur.
- Kanatlar dik basılır (80 mm yüksek, ince). En az 5 mm kenar eteği (brim) kullanın ve dış duvarı yavaş basın (20-30 mm/s).
- Pervane, iniş takımları ve küçük pimlerde de brim kullanın.
- Kuyruk firar kenarı üstünde basılır, böylece çatalların katmanları bacak boyunca uzanır ve kolay kırılmaz.
- En ince ayrıntılar (çizgiler, kanat firar kenarı) 0,4 ile 0,6 mm arasındadır; ince duvar algılama açık olsun.
- Geçme yuvalarının çevresinde en ince cidar yaklaşık 0,6 mm; yalnız burun sondası yuvasının ağzında yerel olarak 0,5 mm'ye, pahlı yuva ağızlarının kenarında 0,4 mm'ye iner. Oyuk numaranın olduğu yerde kuyruk 0,9 mm kalır.
- Kirişler gövde üstüyle birlikte yatık basılır.

## Geçmeler

Bütün geçmeler her yanda 0,13 mm boşlukla çizildi. Sıkı gelirse pimi hafifçe zımparalayın, küçük parçaları bir damla yapıştırıcıyla sabitleyin.

- Sol kanatta önde geniş, arkada dar pim; sağ kanatta iki eşit pim vardır. Bir kanat baş aşağı ya da ön-arka ters çevrilip karşı tarafa takılamaz. Kanatları pimlerine yapıştırın.
- Kamalar ve pervane mili köşesi kırık kare kesitlidir.
- Kuyruk dillerinin ön alt köşesi pahlıdır; dillerin kirişin altından çıkan ucu karın yüzgeci gibi görünür.

## Montaj

1. Gövde altının üst yüzündeki yuvalara iki kamayı takın, gövde üstünü kapatıp yapıştırın.
2. Burun sondasını burun ucuna takın; yuvaya yalnız kanatlı çıkıntısı üstteyken girer, yapıştırın.
3. Pervane milini motorun arkasına takın, pervaneyi mile geçirin.
4. Kuyruğu kirişlerin üstünden dikey indirin, siyah kenarlar öne bakar.
5. Kanatları katlanma yüzündeki pimlere yandan itip yapıştırın; yuvarlak hücum kenarı öne bakar.
6. Burun takımını gövde altına, ana takımları kanat köklerinin altına takıp yapıştırın. Takımlar tek yönde oturur: burun takımında far öne, makas arkaya; ana takımlarda uzun payanda öne bakar. İki ana takım aynıdır.
7. Uçağı tabana indirin, üç tekerlek yuvalarına otursun. Yerinden oynamasın isterseniz tekerleklere birer damla yapıştırıcı koyun.

Uçağın ağırlığını üç takım bacağı taşır. Ana dikmelerin en ince yeri 1,5 mm, payanda ve makasların 0,85 mm, takım pimleri 1,5 mm kalınlığındadır; sökerken payandalara dikkat edin. İki gövde parçası dolu basıldığında ağırlık merkezi ana tekerleklerin yaklaşık 5 mm önündedir (burun tekerine yükün %12'si biner, maket yaklaşık 15 derece arkaya yatırılmadan devrilmez; bu hesaptır, basılıp denenmedi).

![parçalar](render_parcalar.png)
![geçmeler](render_montaj.png)

## Emin olunmayanlar

- Resmî ölçülerden yalnız açıklık, boy ve yükseklik var. Gövde kesitleri, kanat veteri, dihedral, kuyruk ölçüleri ve iniş takımı yerleri fotoğraflardan göz kararı oranlandı. Üstten ölçülü bir görünüş bulunamadı.
- Pervane çapı (2,0 m alındı) doğrulanamadı. Pala sayısı fotoğraflardan 3 olarak sayıldı. Pala burulması basılabilsin diye yalnız arka yüzde taklit edildi.
- Kiriş aralığı (2,3 m) pervane kirişlere değmeyecek şekilde seçildi.
- Askıların sayısı ve yeri (her kanatta 3) doğrulanamadı.
- Antenlerin, panel kapaklarının, menteşe kaportalarının ve hava ağızlarının yerleri yaklaşıktır.
- Kuyruk numarası TCG Anadolu fotoğraflarındaki PT-4 uçağından alındı. O karede PT-4 üzerinde kiriş altında bir bölme ve kanat altında yük var; ikisi de konmadı. Envanterdeki seri uçakların numarası ve işaretleri bulunamadı; PT ile seri uçak arasındaki dış fark doğrulanamadı.
- Kirişlerdeki firma işaretleri ve diğer yazılar konmadı.

## Kaynaklar

Envantere giriş: MSB, TB3'ün Kara Kuvvetleri envanterine alındığını açıkladı (Eylül 2025; Temmuz 2026'da yeni teslimat).

- https://www.hurriyetdailynews.com/bayraktar-tb3-drone-inducted-into-turkish-army-213248
- https://www.savunmasanayist.com/tskya-bayraktar-tb3-teslimati/
- Ölçüler: https://baykartech.com/en/uav/bayraktar-tb3/
- Fotoğraflar (yalnız bakıldı, kopyalanmadı): https://commons.wikimedia.org/wiki/Category:Bayraktar_TB3 ve Baykar'ın TB3 sayfası
- Burundaki uzun sonda: Commons "Bayraktar TB3 on the runway of TCG Anadolu - 1.jpg", "Drone tb3 et armement au Bourget 2025.jpg" ve Baykar sayfasındaki yakın çekim
- Yan noktalar ve kapak yerleri: "Drone tb3 et armement au Bourget 2025.jpg"; kuyruk menteşeleri ve iç kapaklar: "Baykar Bayraktar TB3 Teknofest 2025.jpg"

## Yeniden üretme

    python tb3.py .
    blender --background --factory-startup --python tb3_blender.py -- .

Python için `manifold3d` ve `numpy` gerekir. Yazılar Windows'taki Arial Bold'dan alınır.

## Lisans

Kod MIT (LICENSE), modeller ve görseller CC BY 4.0 (LICENSE-MODELS).
