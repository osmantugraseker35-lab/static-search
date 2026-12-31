# Ölçümler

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
