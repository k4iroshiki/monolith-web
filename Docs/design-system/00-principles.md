# 00 — Prinsip Desain

**Ancient symbolism. Cosmic atmosphere. Modern engineering.**

## Dua lapisan visual

| Lapisan | Tugas | Wujud |
|---|---|---|
| Technical / Architectural | Struktur dan hierarki | Grid hairline, border 1px, sudut tajam, nomor section, metadata monospace |
| Cosmic / Luminous | Atmosfer dan penekanan | Aurora, gradien biru-cyan, glass dan liquid glass secukupnya |

Jangan terapkan keduanya ke semua komponen. Struktur datang dari lapisan teknis; atmosfer hanya pada titik penting.

## Lakukan

- Satu palet global untuk ketiga app.
- Bedakan app lewat komposisi, hierarki tipografi, kepadatan, dan intensitas efek.
- Utamakan keterbacaan dan aksesibilitas.
- Beri alasan struktural untuk setiap elemen dekoratif.

## Jangan

- Membuat palet brand terpisah per app.
- Memaksakan grid ATLAS ke ORACLE.
- Memberi glass pada semua komponen atau menganimasikan semua background.
- Memakai kartu SaaS serba membulat.
- Memakai tema HUD/militer: boot-up, layar rusak, glitch, scan-line, gaya command-line.
- Menulis anotasi teknis palsu (ID, koordinat, status) yang tidak mewakili data nyata.

## Boleh

Nomor section, label kategori, timestamp, dan ID dalam monospace, **selama isinya informasi nyata** dan label fungsionalnya langsung dipahami.

## Aksesibilitas

- Kontras 4,5:1 untuk teks normal; 3:1 untuk teks besar dan batas komponen interaktif.
- Semua aksi bisa dipakai lewat keyboard dengan fokus terlihat.
- Status tidak hanya dibedakan lewat warna.
- `prefers-reduced-motion` dihormati di ketiga app.
