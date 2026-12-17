# AGENTS.md — MONOLITH

File ini dibaca otomatis oleh AI coding agent sebelum bekerja. Isinya sengaja tipis:
aturan keras + router. Detail ada di `Docs/`. Jangan menyalin isi dokumen lain ke sini.

Bahasa kerja: Indonesia. Istilah teknis tetap bahasa Inggris.

---

## 1. Gambaran Proyek

Monorepo **npm workspaces** (bukan Turborepo/Nx) berisi tiga web app, satu REST API,
dan satu shared package.

| Nama | Peran | Karakter desain |
|---|---|---|
| **ATLAS** | Dashboard admin | Technical grid |
| **ORACLE** | Web publik: artikel blog dan kabar pribadi | Editorial, industrial Swiss modern. Efek secukupnya, tidak padat elemen |
| **AETHER** | Portfolio pribadi | Cinematic technical. Efek lebih kaya hanya diizinkan di sini |
| `Server` | NestJS, API terpusat | - |
| `Packages/*` | Shared UI, token, font | - |
| `Database` | Prisma + PostgreSQL (bukan workspace npm) | - |

> Nama folder workspace di disk bisa berbeda dari nama di atas. Cek `package.json`
> root (`workspaces`) sebelum membuat path. Folder bersifat case-sensitive di Docker/Linux.

Palet global: charcoal + electric blue/cyan. Font: ZZZ, Manrope, Cormorant Garamond,
IBM Plex Mono (aset global di `Packages/`). Nilai token **hanya** diambil dari file token,
bukan dari dokumen ini.

---

## 2. Aturan Keras (jangan dilanggar tanpa konfirmasi eksplisit user)

1. Web publik (ORACLE, AETHER) **tidak pernah** connect langsung ke database. Semua lewat `Server`.
2. **Warna selalu dari token.** Dilarang hardcode hex/rgb di komponen.
3. Tailwind v4 hanya untuk token warna dan tipografi dasar. Layout, spacing custom,
   posisi, animasi, dan breakpoint custom memakai **CSS Modules**. Ragu? Default ke CSS Modules.
4. Jangan rename folder workspace tanpa memperbarui `workspaces`, `docker-compose.yml`, dan Dockerfile.
5. Versi Next.js/React/Tailwind harus sama di semua workspace.
6. Item konfirmasi terbuka milik user: kerjakan hanya setelah ada jawaban eksplisit.
   Selisih antara dokumen dan kode dicatat, bukan dipilih sepihak.
7. Jangan menambah efek atau kepadatan visual di ORACLE di luar yang diminta.
   Efek yang lebih kaya hanya untuk AETHER.
8. **Aksi git sensitif dilarang.** Agent tidak boleh menjalankan perintah git yang mengubah
   riwayat, working tree, branch, atau remote. Semua itu dilakukan user sendiri.
   - **Boleh (read-only):** `git status`, `git diff`, `git log`, `git show`, `git blame`,
     `git branch` (hanya untuk melihat daftar).
   - **Dilarang tanpa instruksi eksplisit user di pesan saat itu:** `git add`, `commit`,
     `push`, `pull`, `fetch`, `merge`, `rebase`, `reset`, `revert`, `cherry-pick`,
     `checkout`/`switch` (pindah atau membuat branch), `restore`, `stash`, `clean`, `tag`,
     `branch -d/-D`, `remote`, `config`, serta aksi setara lewat CLI atau API lain
     (misalnya `gh pr create`, `gh release`).
   - **Tidak pernah dilakukan, sekalipun diminta secara tersirat:** `push --force`,
     `reset --hard`, `clean -fd`, `--no-verify`, atau perintah lain yang menghapus pekerjaan
     atau melewati hook. Bila user memintanya, ingatkan risikonya dan minta konfirmasi ulang.
   - Izin yang diberikan sekali hanya berlaku untuk perintah yang disebut, bukan untuk seluruh sesi.
   - Bila tugas membutuhkan aksi git, berhenti, jelaskan alasannya, dan berikan perintah yang
     perlu dijalankan user. Jangan menjalankannya sendiri.
   - Bila ada perubahan uncommitted yang bukan berasal dari tugas ini, jangan disentuh,
     di-stash, atau di-revert. Cukup laporkan.

---

## 3. Alur Wajib

1. Baca dokumen yang relevan (lihat router).
2. **Kirim TODO dan tunggu konfirmasi** sebelum eksekusi. Detail: `Docs/agents/workflow.md`.
3. Eksekusi sesuai ruang lingkup yang disetujui.
4. Verifikasi dengan `Docs/agents/done-checklist.md` sebelum menyatakan selesai.
   Tutup dengan daftar file yang berubah dan saran pesan commit (format Conventional Commits).
   Commit dilakukan oleh user, bukan agent.

---

## 4. Router

| Pemicu | Baca |
|---|---|
| Input singkat atau belum jelas | `Docs/agents/prompt-expander.md` |
| Mengubah visual apa pun | `Docs/design-system/README.md` (lalu ikuti urutan bacanya) |
| Redesign satu halaman | `Docs/agents/templates/page-redesign.md` |
| Revisi hasil sebelumnya | `Docs/agents/templates/revision.md` |
| Komponen UI atau animasi | `Docs/agents/templates/component-ui.md` |
| Fitur baru (FE/BE) | `Docs/agents/templates/featured-spec.md` |
| Memilih skill | `Docs/agents/skills-routing.md` |
| Sebelum menyatakan selesai | `Docs/agents/done-checklist.md` |
| Perlu tahu posisi pekerjaan terkini | `Docs/agents/state/CURRENT.md` |

## 5. Sumber Kebenaran

Bila terjadi konflik: (1) kode yang berjalan dan file token, (2) file ini,
(3) dokumen di `Docs/`. Selisih dilaporkan di laporan sesi dan dicatat ke
`Docs/agents/state/CURRENT.md`.

---

# Panduan Penulisan Kode & Clean Code

## Prinsip Utama

Tulis kode yang bersih, mudah dibaca, dan mudah dirawat. Utamakan kejelasan, konsistensi,
dan struktur yang tepat dibanding kompleksitas atau penjelasan yang berlebihan.

## 1. Komentar & Dokumentasi

- Hindari komentar yang berlebihan atau tidak perlu di source code.
- Jangan menambah komentar yang hanya mengulang apa yang sudah jelas dari kodenya.
- Jangan menjelaskan setiap fungsi, variabel, kondisi, atau statement lewat komentar.
- Tambahkan komentar hanya bila logikanya benar-benar kompleks, tidak kentara, atau butuh konteks penting.
- Gunakan komentar untuk menjelaskan **mengapa sesuatu dilakukan**, bukan **apa yang dilakukan kode**.
- Pertahankan komentar dan dokumentasi yang sudah bermakna.
- Jangan menambah TODO yang redundan, komentar dekoratif, atau pembatas section yang tidak perlu.

## 2. Struktur Kode & Keterbacaan

- Jaga struktur kode tetap bersih, konsisten, dan logis.
- Ikuti arsitektur, konvensi penamaan, dan standar format yang sudah ada di proyek.
- Buat fungsi dan komponen fokus pada satu tanggung jawab.
- Hindari fungsi yang terlalu panjang, kondisi bersarang yang dalam, dan abstraksi berlebihan.
- Pisahkan concern secara wajar tanpa overengineering.
- Gunakan nama yang bermakna dan deskriptif untuk variabel, fungsi, komponen, dan file.
- Jaga indentasi, spasi, dan baris kosong tetap konsisten.
- Kelompokkan logika yang berkaitan dan pisahkan tanggung jawab yang tidak berhubungan.
- Hindari one-liner yang tidak perlu bila mengurangi keterbacaan.

## 3. Disiplin Implementasi

- Pilih solusi yang sederhana, efisien, dan mudah dirawat.
- Hindari kode duplikat dan dependency yang tidak perlu.
- Jangan membuat abstraksi kecuali memberi manfaat praktis.
- Hindari mengubah kode yang tidak terkait atau mengubah perilaku yang sudah ada tanpa alasan jelas.
- Gunakan ulang utility, komponen, tipe, dan konvensi proyek yang sudah ada bila memungkinkan.
- Jaga implementasi tetap proporsional dengan kebutuhan yang sebenarnya.

## 4. Standar Kualitas Akhir

Sebelum menganggap implementasi selesai:

- Pastikan kode terformat dengan benar dan mudah dinavigasi.
- Hapus komentar yang tidak perlu, import, variabel, dan dead code yang tidak terpakai.
- Periksa logika yang terduplikasi dan hindari kompleksitas yang tidak perlu.
- Pastikan penamaan dan struktur tetap konsisten dengan proyek.
- Verifikasi bahwa implementasi berjalan sesuai tujuan.

## Aturan Akhir

**Tulis kode yang menjelaskan dirinya sendiri lewat struktur dan penamaannya. Jaga komentar
tetap minimal, bermakna, dan disengaja. Utamakan arsitektur yang bersih, keterbacaan, dan
kemudahan perawatan tanpa overengineering.**