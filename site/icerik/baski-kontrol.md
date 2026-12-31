# baski-kontrol

STL ve 3MF dosyalarını 3D baskıdan önce kontrol eder. Sorunlu yerleri modelin üstünde gösterir, ne yapılacağını yazar.

[**Tarayıcıda dene**](https://osmantugraseker35-lab.github.io/baski-kontrol/) · [English](#english)

![Altay kulesinde bulunan ince duvarlar ve çıkıntılar](docs/ekran.jpg)

Kontrol tarayıcının içinde yapılır, dosya hiçbir yere yüklenmez.

## Neye bakar

| Kontrol | Ne arar |
|---|---|
| Ölçek | Metre ya da inç olarak dışa aktarılmış model |
| Tablaya sığma | Yazıcının baskı alanı, gerekirse Z ekseninde döndürerek |
| Açık yüzey | Ağdaki delikler |
| Çakışan kenar | İkiden fazla yüzün paylaştığı kenarlar |
| Ters yüzey | İçeri bakan üçgenler |
| İnce duvar | İki hattan dar duvar, iki katmandan ince yüzey |
| Kopuk parça | Gövdeye hiç değmeyen parçalar |
| Havada başlayan bölge | İlk katmanı boşluğa denk gelen yerler |
| Çıkıntı | Açı sınırını aşan yüzeyler ve altlarındaki destek hacmi |
| Tabla teması | Yüksekliğine göre küçük kalan taban |

Ayrıca daha az destek isteyen baskı yönünü arar ve döndürülmüş STL'yi verir.

## Komut satırı

Node.js 22 ya da üstü gerekir.

```bash
npx github:osmantugraseker35-lab/baski-kontrol model.stl
```

```
1_govde_bas  107,5 x 32 x 31,1 mm, 47,8 cm³, 12.322 üçgen
  uyarı  İnce duvar: 51 mm² bölge ince, kalınlığı 0,17 mm'ye kadar düşüyor.
         Tek hat ya da tek katman basılır, kırılgan olur.
  uyarı  Havada başlayan bölge: 8 bölge boşlukta başlıyor, en alçağı 17,1 mm yükseklikte.
         Desteksiz basılırsa ilk katmanı düşer. Destek aç ya da yönünü değiştir.
  uyarı  Çıkıntı: 342 mm² yüzey 45° sınırını aşıyor.
         Altındaki boşluk 2,2 cm³. Destek aç ya da yönünü değiştir.
  Basılır, uyarılara bak
```

Düzeltilmesi gereken bir hata varsa çıkış kodu 1 olur, bu yüzden CI içinde de kullanılabilir. `--json` ile sonuç JSON olarak alınır, `--yon` baskı yönü arar, bütün seçenekler `--help` ile listelenir.

## Nasıl çalışır

**Sütunlar.** Model, tablaya dik 0,2 mm'lik sütunlara bölünür ([columns.ts](src/core/columns.ts)). Her sütunda yüzey kesişimleri yüksekliğe göre sıralanır ve sarım sayısı tutulur: alta bakan yüz malzemeye giriş, üste bakan yüz çıkıştır. Sayı sıfırdan farklıysa orası doludur. İç içe geçen parçalar böylece ayrıca birleştirme işlemi yapmadan tek hacim olur.

Kenarı paylaşan iki üçgen aynı noktayı iki kez saymasın diye kenar testi, uçları köşe numarasına göre sıralayarak yapılır. Yuvarlama hatası iki üçgende de aynı çıkar.

**Havada başlayan bölgeler.** Bir ada ancak yeni bir sütun aralığının başladığı katmanda doğabilir. Bu yüzden bütün katmanlar taranmaz, yalnızca o katmanda başlayan aralıklar komşularıyla gruplanır ve bir alt katmana değen var mı diye bakılır ([support.ts](src/core/checks/support.ts)).

**İnce duvar.** Yüzeyden içeri ışın atılıp karşı yüze kadar olan mesafe ölçülür ([walls.ts](src/core/checks/walls.ts)). Işın sorguları sınırlayıcı kutu ağacıyla hızlandırılır. Sınır yüzeyin eğimine göre değişir, çünkü dik duvarı nozül genişliği, yatay yüzeyi katman yüksekliği belirler.

**Baskı yönü.** Parçanın en büyük düz yüzeyleri sırayla tablaya yatırılır, her duruşta destek hacmi hesaplanır ve en azı seçilir ([orient.ts](src/core/orient.ts)).

Çekirdek ([src/core](src/core)) ekrandan bağımsızdır. Web sayfası onu bir Web Worker içinde, komut satırı doğrudan çağırır.

## Gerçek parçalarda sonuç

Kendi maketlerimden 245 parçada denendi, toplam 1,9 milyon üçgen:

| Sonuç | Parça |
|---|---|
| Baskıya hazır | 74 |
| Uyarı var | 169 |
| Düzeltilmeli | 2 |

En işe yarayan bulgu TCG Anadolu'nun baş gövdesinden çıktı: güverte altındaki sekiz destek üçgeninin ucu gövdeye değmiyor, 0,4-1,3 mm açıkta başlıyordu. Ekranda bitişik görünüyordu.

214 bin üçgenli en büyük parçanın kontrolü yaklaşık 2,6 saniye sürüyor.

## Sınırları

- İki ucu desteklenen kısa köprüler de çıkıntı sayılır. Çoğu yazıcı bunları desteksiz basar.
- Sütun aralığından (0,2 mm, büyük parçalarda daha geniş) küçük ayrıntılar kaçabilir.
- Destek hacmi, çıkıntının altındaki boşluğun tamamıdır. Dilimleyicinin harcayacağı malzeme bundan azdır.

## Geliştirme

```bash
npm install
npm run dev      # web arayüzü
npm test         # testler
npm run build    # komut satırı ve web çıktısı
```

Testler sonucu elle hesaplanabilen şekillerle yapılır: kutu, koni, iç içe geçmiş ve kopuk parçalar.

## English

Checks STL and 3MF files before 3D printing: open meshes, flipped faces, thin walls, loose parts, islands, overhangs, bed fit and bed contact. It also searches for the orientation that needs the least support. Runs in the [browser](https://osmantugraseker35-lab.github.io/baski-kontrol/) (switch to English at the top right) or on the command line:

```bash
npx github:osmantugraseker35-lab/baski-kontrol model.stl --dil en
```

The geometry core is plain TypeScript with no 3D library. It samples the model into vertical columns using winding numbers, finds islands from column starts, and measures wall thickness with rays through a bounding volume hierarchy.

## Lisans

Kod [MIT](LICENSE) lisanslıdır. Örnek model `public/altay-kule.stl`, [Altay_3D_Maket](https://github.com/osmantugraseker35-lab/Altay_3D_Maket) deposundan gelir ve CC BY 4.0 ile lisanslıdır.
