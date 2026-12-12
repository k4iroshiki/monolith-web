# Pages — Oracle (Web Artikel Mandiri)

> Struktur route terverifikasi: `Oracle/app/` — articles, articles/[slug],
> series, series/[slug], about, config, loading, not-found, api/revalidate.
> Komponen: `components/{about,article,home,layout,providers,series}`.

Oracle adalah aplikasi Next.js mandiri, single-language (tanpa next-intl),
dengan ISR + on-demand revalidation (`revalidateTag('posts'|'post:slug'|'tags')`
dipicu webhook dari Server saat Atlas mengubah artikel).

## Identitas visual

- Body font: **ZZZ** (`var(--font-zzz)`), teks `--color-warm-silver`, background `--color-base`.
- Aksen: **prima orange `#FD8A34`** (±97 pemakaian di CSS — selection, aksen section, hover).
- Sidebar + tab mobile layout (`components/layout/sidebar`).

## Struktur halaman artikel (spec, minus komentar)

```
Breadcrumb (Series / [Judul])
Metadata Bar (tanggal, tag topik, status: RESOLVED/ONGOING)
Judul (Bold Condensed)
Body (Markdown)
├── H2/H3 condensed kecil
├── Paragraf (Warm Silver, line-height lapang)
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

Spec lama (Bab 9.3) menyebut field `language: "en" | "id"` per entri report +
filter bahasa. Status implementasi di Oracle tidak terverifikasi → TODO #8.
