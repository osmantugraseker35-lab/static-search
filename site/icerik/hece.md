# hece

Sözdizimi Türkçe olan, türleri derlenirken denetlenen küçük bir programlama dili. Derleyicisi Rust ile yazıldı, çıktısı çöp toplayıcılı WebAssembly (WasmGC). Aynı derleyici hem komut satırında hem tarayıcıda çalışır.

**[Tarayıcıda dene](https://osmantugraseker35-lab.github.io/hece/)**

![Deneme sayfası](docs/deney.jpg)

```
çeşit Şekil {
  Daire(kesir)
  Dikdörtgen(kesir, kesir)
}

işlev alan(ş: Şekil) -> kesir {
  seç ş {
    Daire(r) -> 3.14159 * r * r
    Dikdörtgen(en, boy) -> en * boy
  }
}

sabit şekiller = [Daire(1), Dikdörtgen(2, 3.5)]
yaz(şekiller.eşle(alan))
```

Bir çeşidi `seç` içinde unutursan program derlenmez, eksik olan söylenir:

```
hata: Karşılanmayan durum var: `Kutu(_, Var(yanlış))`
 --> deneme.hece:4:7
  |
4 |   seç ş {
  |       ^
  = `Kutu(_, Var(yanlış)) -> ...` ya da `_ -> ...` ekle.
```

## Kurulum

Rust 1.98 ya da yenisi gerekir.

```
cargo install --git https://github.com/osmantugraseker35-lab/hece hece
```

```
hece dosya.hece                 çalıştırır
hece denetle dosya.hece         yalnızca hataları gösterir
hece derle dosya.hece -o x.wasm modülü yazar
hece wat dosya.hece             modülün okunur hâli
```

## Dil

`sabit` değişmez, `değişken` değişir. Türler çoğu yerde yazılmadan bulunur, işlevlerin parametrelerinde ve sonucunda yazılır.

| Tür | Örnek | |
|---|---|---|
| `tam` | `42`, `1_000_000` | 64 bit, taşarsa program durur |
| `kesir` | `3.14`, `1e9` | 64 bit kayan nokta |
| `metin` | `"toplam {a + b}"` | `{}` içine her ifade yazılabilir |
| `mantık` | `doğru`, `yanlış` | `ve`, `veya`, `değil` |
| `[T]` | `[1, 2, 3]` | büyüyen liste |
| `Sözlük<K, V>` | `sözlük()` | eklenme sırasını korur |
| `Seçenek<T>` | `Var(3)`, `Yok` | olmayabilen değer, boş değer (null) yoktur |
| `(A) -> B` | `x -> x * 2` | işlevler de değerdir |

```
yapı Kitap { ad: metin, sayfa: tam }

işlev en_uzun(raf: [Kitap]) -> Seçenek<Kitap> {
  raf.sırala((a, b) -> a.sayfa > b.sayfa).ilk()
}

sabit raf = [Kitap(ad: "Çalıkuşu", sayfa: 544), Kitap(ad: "İnce Memed", sayfa: 436)]

seç raf.en_uzun() {
  Var(k) -> yaz(k.ad)
  Yok -> yaz("raf boş")
}

her k içinde raf {
  eğer k.sayfa < 500 { atla }
  yaz("{k.ad} kalın")
}

işlev ikinci<T>(liste: [T]) -> Seçenek<T> {
  eğer liste.uzunluk() > 1 { Var(liste[1]) } değilse { Yok }
}
```

- `x.f(y)` ile `f(x, y)` aynı çağrıdır, kendi yazdığın işlevler de böyle çağrılır.
- `eğer`, `seç` ve `{ ... }` değer verir. İşlevin son satırı sonucudur, erken çıkmak için `dön` vardır.
- `her i içinde 0..10` ve `0..=10`, `sürece koşul { }`, `kır`, `atla`.
- `==` liste, yapı, çeşit ve sözlüklerde içeriği karşılaştırır.
- Metinlerde `<` Türk alfabesine göredir: ç, c'den sonra; ı, i'den önce gelir. `büyük_harf` ve `küçük_harf` ı/I ile i/İ ayrımını bilir.
- Dosyanın en üstündeki deyimler ana programdır. İşlevler oradaki değişkenleri görmez.

Hazır işlevlerin çoğu dilin kendisiyle yazıldı: [hazir.hece](derleyici/src/hazir.hece). Daha uzun programlar [ornekler](ornekler) klasöründe: heceleme, işlem çözümleyici, N vezir, Yaşam Oyunu, Mandelbrot.

## Nasıl çalışır

```
kaynak → lexer → parser → check + coverage → emit → .wasm
```

- **Türler** birleştirmeyle (unification) bulunur, beklenen tür içeri taşınır; `sabit x: kesir = 1` ve `liste.eşle(x -> ...)` bu yüzden ek yazı istemez.
- **Genel işlevler** kullanıldıkları her tür için ayrı derlenir. `[tam]` düz bir `i64` dizisidir, kutulanmaz.
- **`seç` denetimi** Maranget'nin yöntemiyle yapılır: eksik durumun örneğini ve hiç gelinmeyecek kolları verir.
- **Bellek** çalıştıranındır. Yapılar, listeler ve yakalayan işlevler WasmGC nesnesidir, modülün içinde çöp toplayıcı yoktur; heceleme örneği 4 KB tutar.
- **Çalışma hataları** (sınır dışı, sıfıra bölme, taşma) kaynak satırıyla bildirilir. Hazır bir işlevin içinde çıkan hata, onu çağıran satırda görünür.
- **Tarayıcıda** derleyicinin kendisi WebAssembly'dir (240 KB, gzip). Program ayrı bir iş parçacığında koşar, sonsuz döngü sayfayı dondurmaz.

## Testler

Derleyicinin doğruluğu en çok rastgele programlarla denenir. Bir üreteç türleri tutan programlar yazar; her biri hem WebAssembly'ye derlenip çalıştırılır hem de testler için yazılmış düz bir yorumlayıcıyla yürütülür. İkisinin çıktısı ve durma hatası aynı olmalıdır. Yerelde 400, CI'da her seferinde başka 2.000 program denenir.

Yorumlayıcı aynı denetlenmiş ağacı okuduğundan çözümleyici ve tür denetimindeki yanlışı göremez. Onlar için beklenen çıktısı elle yazılmış programlar, hata iletisi testleri ve bozuk kaynak denemeleri var. Örnekler ayrıca Node'da, sayfanın kullandığı kodla koşar ve komut satırıyla aynı çıktıyı vermek zorundadır.

```
cargo test
TOHUM=5000 TOHUM_BASI=100000 cargo test -p hece --test fark
```

## Hız

Beş koşunun en kısası, milisaniye; başlama ve derleme süresi hariç. i5-11400F, Windows 11, Node 26.15, Python 3.14. Kaynaklar [olcum](olcum) klasöründe.

| | hece (wasmtime) | hece (V8) | Rust | JavaScript | Python |
|---|--:|--:|--:|--:|--:|
| `fib(38)` | 226 | 136 | 85 | 334 | 4689 |
| 20 milyona kadar asallar | 178 | 232 | 118 | 332 | 1919 |
| Sözlüğe 5 milyon ekleme | 511 | 416 | 81 | 315 | 1518 |

hece her tam sayı işleminde taşmayı denetler, bu derlemedeki Rust denetlemez. Sözlük dilin kendisiyle yazıldığı için JavaScript'in yerleşik `Map`'inden yavaştır.

## Sınırlar

- Tek dosya; modül ve paket yok.
- Dosya, ağ ve tarih işlevi yok. Program yalnızca `oku()` ve `yaz()` ile konuşur.
- Döngü kuran yapılar (kendini içeren liste gibi) `==` ve `yaz` ile sonsuza gider, program özyineleme hatasıyla durur.
- Özyineleme derinliği çalıştırana bağlıdır, tarayıcıda komut satırından daha sığdır.
- Metinde "harf" bir Unicode kod noktasıdır; birleşen işaretli harfler ve bazı emojiler birden çok sayılır.
- WasmGC gerekir: Chrome 119, Firefox 120, Safari 18.2 ve sonrası.

## Geliştirme

```
cargo run -p hece -- ornekler/hecele.hece

cd web
npm install
npm run wasm     # wasm32-unknown-unknown hedefi kurulu olmalı
npm run dev
```

`derleyici/` dili, `komut/` komut satırını, `tarayici/` derleyicinin tarayıcı yüzünü, `web/` sayfayı içerir.

## In English

hece ("syllable") is a small statically typed language with Turkish syntax. The compiler is written in Rust and emits WebAssembly GC; it runs on the command line through wasmtime and, compiled to WebAssembly itself, in the [playground](https://osmantugraseker35-lab.github.io/hece/). It has generics by monomorphisation, sum types with exhaustiveness checking, closures, local type inference, overflow-checked integers and Turkish-aware text functions. The code generator is tested by running random well-typed programs through both the compiled module and a reference interpreter and comparing the results.

## Lisans

[MIT](LICENSE)
