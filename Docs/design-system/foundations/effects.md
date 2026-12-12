# Foundations — Efek Visual

| Efek | ATLAS | ORACLE | AETHER |
|---|---|---|---|
| Aurora | Overview, status sistem | Hero, artikel unggulan | Hero dan section utama |
| Glass | Callout penting | Sangat jarang | Panel unggulan |
| Liquid glass | Tidak | CTA unggulan saja | CTA utama |

## Aurora

Dasar gelap, radial gradient `#1951FC` dan `#3781FC` dengan transisi ke `#CBE9FD`, opasitas rendah. Statis pada halaman padat konten; animasi lambat (20 detik atau lebih) hanya pada hero tertentu.

## Glass

`background: rgba(26,26,26,.6); border: 1px solid rgba(240,245,247,.08); backdrop-filter: blur(20px);`

Sediakan latar solid bila `backdrop-filter` tidak didukung.

## Larangan

- Tidak pada tabel padat, form kompleks, atau badan artikel.
- Tidak menumpuk beberapa glow.
- Maksimal satu area aurora animasi per layar.
