# 00 — Prinsip Desain Kairoshi

> Migrasi dari `archive/DESIGN.md` Bab 1. Bagian "kenapa", bukan "bagaimana".

## Premis

Kairoshi adalah situs portofolio profesional — diperlakukan seperti website
profesional pada umumnya, dengan kualitas visual, komponen, dan animasi yang
ditingkatkan. Peningkatan datang dari **kejelasan struktur dan presisi
eksekusi**, bukan objek dekoratif rumit atau tema fiksi.

## Referensi dan batasannya

| Referensi | Yang diambil | Yang TIDAK diambil |
|---|---|---|
| Zenless Zone Zero (ZZZ) | Cara UI menyusun informasi: rapi, terstruktur, hierarki jelas, elemen interaktif mudah dikenali | Tema HUD, elemen taktis/militer, nuansa gaming/sci-fi |
| Neverness to Everness (NTE) | Bentuk layout: proporsi lapang, tipografi tenang, nuansa premium dewasa | Struktur narasi atau tema dunia game |
| Swiss Design / editorial modern | Fungsi di atas dekorasi, grid disiplin, ruang negatif cukup | — |

## Larangan keras (berlaku untuk semua app)

- Tidak ada framing "kamu sedang login ke sistem operator", efek boot-up, layar rusak, istilah command-line, atau HUD.
- Tidak ada tema militer/sci-fi pada elemen visual maupun microcopy.
- Setiap elemen visual punya alasan struktural untuk hadir.
- Label fungsional (tombol, navigasi, badge, microcopy) harus dipahami dalam hitungan detik tanpa konteks tambahan.

> ⚠️ **Catatan audit 2026-12-04:** kode `Aether/styles/globals.css` saat ini
> masih memuat keyframes `crt-on`, `glitch`, `scan-line`, dan warna neon cyan
> `#00F5FF` — bertentangan dengan larangan di atas. Status konflik ini ada di
> `TODO-KONFIRMASI.md` item #1. Sampai user memutuskan, jangan menambah
> pemakaian baru efek-efek tersebut, dan jangan juga menghapusnya tanpa konfirmasi.

## Motion sebagai bahasa

Setiap animasi menegaskan perubahan state (transisi, sukses, loading), punya
bobot (squash & stretch halus), terasa presisi dan disengaja. Bukan dekorasi
tanpa makna, bukan juga linear/fade generik ala template.

## Konsistensi antar app

Home, About, Contact, dan Projects di Aether harus terasa sebagai satu produk
visual. Link navigasi menuju Oracle memakai label dan gaya visual yang sama dengan
link internal — pengunjung tidak boleh merasakan "lompatan" ke situs asing.
Atlas dan Oracle boleh punya karakter masing-masing, tapi tetap memakai token
fondasi dari `Packages/ui`.
