# Roadmap Implementasi

Tiap fase satu branch dan satu PR.

| Fase | Pekerjaan | Selesai jika |
|---|---|---|
| 0 | Pulihkan font: `git checkout 83db795 -- Aether/assets/fonts Oracle/assets/fonts Atlas/public/assets/fonts` | Ketiga app berhasil di-build |
| 0 | `.gitignore`: ganti path lama (`Client/`) dengan nama app sekarang, lalu `git rm -r --cached Aether/.next` | `.next` tidak terlacak |
| 1 | Aether meng-import `theme.css`, hapus token duplikat | Tampilan tidak berubah |
| 2 | Tambah token semantic dengan **nilai lama**, ganti hex di komponen | Tampilan tidak berubah |
| 3 | Tambah font baru; ganti nilai token ke palet baru | Kontras sesuai `tokens.md` |
| 4 | Button, Input, Badge, Card | Semua state teruji dengan keyboard |
| 5 | Pilot: halaman artikel ORACLE | Responsif dan nyaman dibaca |
| 6 | ORACLE lainnya, ATLAS, lalu AETHER | Tidak ada fungsi yang rusak |
| 7 | Efek, simbol, motion; QA performa | Reduced-motion berjalan di ketiga app |

Fase 3 mengubah tampilan ketiga app sekaligus. Kerjakan di `staging` dan periksa visual sebelum merge ke `main`.
