# çoğunluk

Birkaç sunucuya yayılmış anahtar-değer deposu. Sunucuların yarısından fazlası ayakta olduğu ve birbirini duyduğu sürece çalışır, yanıtlanmış hiçbir yazmayı kaybetmez. Uzlaşma için [Raft](https://raft.github.io/raft.pdf) algoritmasını kullanır. TypeScript ile yazıldı, çalışırken hiçbir pakete ihtiyacı yok.

**[Tarayıcıda dene](https://osmantugraseker35-lab.github.io/cogunluk/)**: beş sunuculu bir küme sekmenin içinde çalışır. Lideri kapatabilir, hatları kesebilir, günlüklerin ayrışıp yeniden birleşmesini izleyebilirsin.

![D ve E öbür üçünden kopmuş, yazdıkları kesinleşmemiş](docs/kume.jpg)

Resimde D ile E kopuk kalmış. D eski lider, aldığı dört yazmayı (taralı) çoğunluğa ulaştıramadığı için onaylamamış. Öbür üçü B'yi seçip aynı istekleri yeni dönemde kesinleştirmiş. Hatlar bağlanınca taralı girdiler silinir.

## Çalıştırma

Node 24 ya da sonrası gerekir. Derleme adımı yok, Node TypeScript dosyalarını doğrudan çalıştırır.

```
git clone https://github.com/osmantugraseker35-lab/cogunluk
cd cogunluk
```

Üç ayrı terminalde, `7001` yerine sırayla `7001`, `7002`, `7003` yazarak:

```
node src/main.ts sunucu --adres 127.0.0.1:7001 --veri veri/7001 --kume 127.0.0.1:7001,127.0.0.1:7002,127.0.0.1:7003
```

Dördüncüsünde:

```
node src/main.ts yaz şehir İzmir --kume 127.0.0.1:7001,127.0.0.1:7002,127.0.0.1:7003
node src/main.ts oku şehir --kume 127.0.0.1:7001,127.0.0.1:7002,127.0.0.1:7003
node src/main.ts durum --kume 127.0.0.1:7001,127.0.0.1:7002,127.0.0.1:7003
```

Aynı işler HTTP ile de yapılır. Lider olmayan sunucu 307 ile lidere yönlendirir.

| İstek | Yaptığı |
| --- | --- |
| `GET /k/<anahtar>` | Okur. Kesinleşmiş son değeri verir, eskisini vermez. |
| `PUT /k/<anahtar>` | Gövdeyi yazar. `?beklenen=<değer>` ile yalnızca değer buysa, `?yoksa` ile anahtar yoksa. |
| `DELETE /k/<anahtar>` | Siler. |
| `PUT /uyeler` | Kümenin üyelerini değiştirir, birer birer. |
| `GET /durum` | Sunucunun görevi, dönemi, günlüğün neresinde olduğu. |

Yanıtı gelmeyen bir yazma uygulanmış da olabilir. `x-istemci` ve `x-sira` başlıklarıyla gönderilen istek aynı başlıklarla yinelenirse ikinci kez uygulanmaz; `src/client.ts` bunu kendisi yapar.

## Nasıl doğrulandı

Bu tür programların hataları, ancak iletiler belli bir sırayla gecikip sunucular belli bir anda çöktüğünde ortaya çıkar. O yüzden `src/raft` saati, ağı ve diski kendisi kullanmaz, dışarıdan alır. Aynı kod gerçek sunucuda, tarayıcıdaki sayfada ve arıza benzetiminde çalışır.

Benzetimde bir tohum bütün koşuyu belirler: 3 ya da 5 sunucu, 5 istemci, kaybolan, geciken, yinelenen iletiler, tek ve çift yönlü kopmalar, donan sunucular, disk yazmasının ortasında kesilen elektrik, üye ve lider değişiklikleri. Her koşuda şunlar denetlenir:

- Bir dönemde en çok bir lider olur.
- Her sunucu aynı girdileri aynı sırada uygular.
- İstemcilerin gördüğü geçmiş doğrusallanabilir: her işlem, başlangıcı ile yanıtı arasında tek bir anda olmuş gibi dizilebilir.
- Arızalar bitince küme kendiliğinden toparlanır, bekleyen her istek yanıt alır.

CI her seferinde daha önce denenmemiş 4.000 tohum koşturur. Bozulan bir tohum tek başına yeniden oynatılabilir:

```
npm install
npm test
TOHUM_BASI=566 TOHUM=1 node --test test/ariza.test.ts
```

Benzetimin yazarken bulduğu iki hata:

- Yarım yazılmış kayıt başı "bozuk günlük" sayılıyor, elektriği kesilen sunucu bir daha açılmıyordu.
- Yolda gecikmiş bir görüntü (snapshot), sunucunun ondan sonra onayladığı girdileri siliyordu. Yaklaşık iki bin koşunun birinde görüldü, veri kaybına yol açabilirdi.

Testlerin kendisi de denendi. Koda bilerek 12 hata kondu: oyu diske yazmamak, diske yazmadan yanıt vermek, eski dönemin girdisini erken kesinleştirmek, okumadan önce çoğunluğa sormamak gibi. Dokuzunu benzetim yakaladı, kalan üçünü `test/raft.test.ts` içindeki kural testleri.

`test/surec.test.ts` ise gerçek süreçlerle çalışır: istemciler yazıp okurken lider dört kez öldürülür, geçmiş aynı denetimden geçirilir.

## Hız

Aynı Windows makinesinde üç süreç, 100 baytlık değerler. Her yazma en az iki sunucuda `fdatasync` bittikten sonra yanıtlanır. Yeniden ölçmek için `node olcum/yazma.ts`.

| Eşzamanlı istemci | Yazma/sn | Ortanca | Okuma/sn | Ortanca |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 238 | 4,1 ms | 4.230 | 0,2 ms |
| 16 | 1.466 | 10,8 ms | 11.120 | 1,3 ms |
| 128 | 6.362 | 19,5 ms | 9.876 | 12,0 ms |

İstemci sayısı artınca yazmanın hızlanması, aynı anda gelenlerin tek disk yazmasında toplanmasındandır.

## Kod

| Yer | İçinde ne var |
| --- | --- |
| `src/raft/` | Algoritma: seçim, kopyalama, okuma, üye değişikliği, lider devri, görüntü |
| `src/storage.ts` | Sona eklenen günlük, kayıt özetleri, yarım yazmanın ayıklanması |
| `src/kv.ts` | Komutların uygulandığı durum ve istemci oturumları |
| `src/server.ts` | Üçünü birleştiren, saat ve ağdan habersiz sunucu |
| `src/node.ts`, `src/links.ts` | Gerçek saat, HTTP arayüzü, sunucular arası bağlantı |
| `src/sim/` | Benzetim: saat, ağ, disk, istemciler, doğrusallanabilirlik denetleyicisi |
| `src/web/` | Canlı sayfa |

## Sınırlar

- Kimlik doğrulama ve şifreleme yok, sunucular yalnızca güvenilen bir ağda durmalı.
- Bütün veri bellekte durur, görüntü tek iletide gider. Yüzlerce megabaytlık veri için uygun değil.
- Değer en çok 1 MB, metin olarak saklanır.
- Raft yalan söyleyen sunuculara karşı korumaz; yalnızca çöken, donan ve ulaşılamayanlara karşı korur.

## In English

A replicated key-value store built on Raft, in TypeScript with no runtime dependencies. The consensus core takes time, network and disk from outside, so the same code runs in the real server, in a deterministic fault simulation and in the [live browser demo](https://osmantugraseker35-lab.github.io/cogunluk/). It includes pre-vote, check-quorum, linearizable reads (ReadIndex), membership changes, leadership transfer, snapshots and exactly-once writes. Each CI run checks 4,000 new random fault schedules for linearizability.

## Lisans

MIT. Sayfadaki yazı tipi Barlow Semi Condensed, SIL Open Font License 1.1.
