# Measurements

English · [Türkçe](#ölçümler)

## Stemming

`isaretli-1.txt` and `isaretli-2.txt` hold words picked at random from my own README files and grouped by hand. Each line is a word family, and ` / ` splits groups of the same family that differ in meaning:

- words in the same group must join at the same root,
- words in different groups on the same line count neither way, joined or not (`sunucu / sunum`),
- words on different lines must not join.

I fixed code while looking at the first file. The second was unseen data the first time it was measured, and the number in the main README comes from that run. `npm test` runs both.

## Comparison with Pagefind

`sorgular.txt` holds 34 words picked at random from the demo site. Each line has three queries first, then after `:` the spellings on the site that should be found, and after `/` those that count neither way. `*` stands for the rest of a word.

```
npm run site
node olcum/pagefind.ts
```

The second command downloads Pagefind with `npx`, indexes the same pages with it too and prints an address. Opening it in a browser runs the same queries on both engines and prints the result on the page and in the terminal.

---

# Ölçümler

[English](#measurements) · Türkçe

## Kök bulma

`isaretli-1.txt` ve `isaretli-2.txt`, kendi README dosyalarımdan rastgele seçilip elle işaretlenmiş sözcükler. Her satır bir sözcük ailesi, ` / ` aynı aileden ama anlamı ayrılmış grupları böler:

- aynı gruptakiler aynı kökte birleşmeli,
- aynı satırda farklı gruptakiler birleşse de ayrılsa da sayılmaz (`sunucu / sunum`),
- farklı satırdakiler birleşmemeli.

Birinci dosyaya bakarak kod düzelttim. İkincisi ilk kez ölçüldüğünde görülmemiş veriydi, ana README'deki sayı o ölçümden. `npm test` ikisini de çalıştırır.

## Pagefind karşılaştırması

`sorgular.txt` deneme sitesinden rastgele seçilmiş 34 sözcük. Her satırda önce üç sorgu, `:` işaretinden sonra sitede geçen ve bulunması gereken yazılışlar, `/` işaretinden sonra bulunsa da bulunmasa da sayılmayanlar var. `*` sözcüğün devamını karşılar.

```
npm run site
node olcum/pagefind.ts
```

İkinci komut Pagefind'ı `npx` ile indirip aynı sayfaları onunla da dizinler ve bir adres yazar. Adres tarayıcıda açılınca iki motor aynı sorgularla denenir, sonuç hem sayfaya hem uçbirime basılır.
