# beraber

[![Test ve yayın](https://github.com/osmantugraseker35-lab/beraber/actions/workflows/ci.yml/badge.svg)](https://github.com/osmantugraseker35-lab/beraber/actions/workflows/ci.yml)

Birkaç kişinin aynı metni aynı anda yazabildiği düzenleyici. Bağlantı kopunca yazmaya devam edilir; geri gelince herkesin yazdığı birleşir ve bütün kopyalar aynı metne varır.

Birleştirmeyi yapan CRDT hazır kütüphane değil, bu depoda sıfırdan yazıldı.

**[Tarayıcıda dene](https://osmantugraseker35-lab.github.io/beraber/)**. Üç kişilik deneyde bağlantıları tek tek kesip sonucu izleyebilirsin.

![Üç kopyalı ağ deneyi](docs/deney.jpg)

*[English summary below.](#english)*

## Çalıştırma

Node 24 ya da üstü gerekir.

```sh
npm ci
npm run build
npm start
```

`http://127.0.0.1:8080` açılır. `--port`, `--host` ve `--veri` (belgelerin klasörü) seçenekleri var. "Yeni belge" rastgele bir adres üretir, o adresi bilen herkes belgeye yazabilir.

Yukarıdaki canlı sayfada sunucu yok: üç kişilik deney sayfanın içinde çalışır, belgeler de yalnızca aynı tarayıcının sekmeleri arasında eşitlenir.

## Nasıl çalışıyor

**Sıra.** Her karakterin değişmeyen bir kimliği var: yazar ve sıra numarası. Eklenen karakter, yazıldığı anda solunda ve sağında kimin durduğunu taşır. Aynı yere aynı anda yazılanların sırasını YATA'nın [Fugue](https://arxiv.org/abs/2305.00583) ile aynı sonucu veren hâli belirler; iki kişinin cümlesi, sondan başa yazılmış olsa bile iç içe geçmez.

**Silme.** Silinen karakter yerinde kalır, yalnızca görünmez olur. Biri çevrimdışıyken onun yanına yazmış olabilir.

**Saklama.** Art arda yazılan karakterler tek parçada durur. Parçalar, altındaki görünen ve toplam karakter sayısını bilen bir B ağacındadır, konum ve kimlik aramaları logaritmiktir.

**Eşitleme.** Kopya, her yazardan kaç işlem gördüğünü söyler, karşı taraf eksikleri yollar. Güncellemeler kaybolabilir, tekrarlanabilir ya da ters sırada gelebilir; eksiği olan işlem, eksiği tamamlanana kadar bekler.

**Geri alma.** Yalnızca kendi yazdığını geri alır, başkasının yazdığına dokunmaz.

**Sunucu.** Her belge için CRC'li bir günlük tutar. "Kaydedildi" yazısı güncelleme `fsync` ile diske indikten sonra çıkar. Gelen veri olduğu gibi dağıtılmaz: belgeye gerçekten giren işlemler yeniden kodlanıp öyle gönderilir, bozuk veri yalnızca göndereni düşürür. Tarayıcı ayrıca kendi kopyasını IndexedDB'de tutar.

Kod haritası: [src/crdt](src/crdt) birleştirme ve biçim, [src/sync](src/sync) ağdan bağımsız eşitleme, [src/server](src/server) sunucu, [src/web](src/web) arayüz. Arayüzdeki metin kutusu [CodeMirror 6](https://codemirror.net/).

## Testler

```sh
npm test
```

- **Yakınsama:** 2 ile 5 arası kopya rastgele yazar, siler, geri alır; güncellemeler karışık sırada, tekrarlı ve eksik ulaşır. Sonunda hepsi aynı metinde olmalı, metin de aynı kuralın harf harf çalışan sade hâliyle ([test/reference.ts](test/reference.ts)) aynı çıkmalı. Her koşuda 400 tohum denenir, `TOHUM=10000` ile artırılır.
- **Sunucu:** Süreç yazarken sekiz kez zorla öldürülür. "Kaydedildi" denmiş her işlem diskteki günlükte bulunmalı.
- **Bozuk veri:** Rastgele bozulmuş 3.000 güncelleme ya reddedilir ya da belgeyi tutarlı bırakır.

## Ölçüm

200.000 düzenleme, 156.065 karakterlik sonuç. i5-11400F, Node 26, [Yjs](https://github.com/yjs/yjs) 13.6.33 ile aynı düzenlemeler:

| | beraber | Yjs |
| --- | ---: | ---: |
| Yazma | 150 ms | 619 ms |
| Güncellemeleri harf harf alma | 299 ms | 680 ms |
| Kayıttan açma | 44 ms | 33 ms |
| Kayıt boyu | 472 KB | 778 KB |

Düzenlemeler gerçek bir yazım kaydı değil, ona benzetilerek üretildi. Yjs düz metinden fazlasını destekler (biçimli metin, dizi, harita), karşılaştırma yalnızca düz metin içindir. `npm run bench` ile tekrarlanabilir.

## Sınırlar

- Yalnızca düz metin.
- Kullanıcı hesabı ve yetki yok, adresi bilen yazar. Kimin yazdığı bilgisi de doğrulanmaz.
- Silinen metin belgenin kaydında kalır, tamamen yok edilemez.
- Belge kaydı 4 MB'ı geçince okunur ama yazılamaz.
- Sunucu tek süreçtir ve TLS yapmaz, internete açacaksan önüne bir ters vekil koy.

## English

A collaborative plain-text editor that keeps working offline, built on a text CRDT written from scratch in TypeScript (YATA ordering equivalent to FugueMax, run-length spans in a counted B-tree, version-vector sync, per-user undo). It ships with a small WebSocket server that acknowledges edits only after `fsync`, and a [live demo](https://osmantugraseker35-lab.github.io/beraber/) where you can cut each replica's connection and watch them converge.

Convergence is fuzz-tested against a naive character-by-character reference with reordered, duplicated and lost updates. A separate test kills the server process mid-write and checks that every acknowledged edit is on disk.

## Lisans

[MIT](LICENSE)
