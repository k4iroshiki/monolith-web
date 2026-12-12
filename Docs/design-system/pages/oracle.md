# Pages — Oracle (Web Artikel Mandiri)

> Struktur route terverifikasi: `Oracle/app/` — articles, articles/[slug],
> series, series/[slug], about, config, loading, not-found, api/revalidate.
> Komponen: `components/{about,article,home,layout,providers,series}`.

Oracle adalah aplikasi Next.js mandiri, single-language (tanpa next-intl),
dengan ISR + on-demand revalidation (`revalidateTag('posts'|'post:slug'|'tags')`
dipicu webhook dari Server saat Atlas mengubah artikel).

## Arah visual — The Source of Knowledge (target)

- Editorial, bukan grid teknis. Whitespace lapang, border secukupnya.
- Beranda: header → featured story → artikel terbaru → pilihan editorial → topik → koleksi → footer.
- Judul menggunakan kombinasi ZZZ font dan instrumentalserif, isi Metropolis-bold atau monsterrat, metadata IBM Plex Mono.
- Aurora hanya di hero dan artikel unggulan.

## Halaman baca

Kolom tengah maksimal `70ch`, latar solid, tanpa animasi atau glass. Daftar isi, progres baca, dan artikel terkait bersifat opsional.

## Struktur halaman artikel (spec, minus komentar)

```
Breadcrumb (Series / [Judul])
Metadata Bar (tanggal, tag topik, status: RESOLVED/ONGOING)
Judul (Cormorant Garamond)
Body (Markdown)
├── H2/H3
├── Paragraf (text-primary, line-height 1.75)
├── Blockquote (border kiri aksen)
└── Code block (monospace, syntax highlight, bg lebih gelap, overflow-x-auto di <pre>)
Tag Footer (pills, sama styling Tag Pills Aether)
```

> ⚠️ Bab 6 dokumen lama masih memuat **Comment/Thread Section** — sistem
> komentar sudah **dihapus total** dari Oracle (lihat DECISIONS.md). Bagian itu
> tidak berlaku; rail & panel komentar sudah dihapus dari kode.

## Mobile

Artikel sudah halaman penuh — cukup kompresi bento untuk metadata bar; code
block horizontal-scroll terkontrol di dalam `<pre>`.

## Bahasa

Single-language. Field `language` per artikel akan ditambahkan (TODO #8).
