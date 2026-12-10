# Git Workflow — KairoshiPortfolio

> Panduan branching dan commit untuk solo developer. Tujuannya satu: `main`
> selalu dalam kondisi bersih dan bisa di-deploy kapan saja, sementara
> pekerjaan aktif terisolasi di branch sendiri.

---

## Prinsip Dasar

- **`main` adalah branch production.** Tidak ada commit langsung ke `main` —
  semua perubahan masuk lewat branch kerja yang di-merge setelah selesai.
- Branch kerja bersifat **tematik dan singkat**: satu branch per fitur/fix/task,
  di-merge begitu selesai, lalu dihapus.
- Commit message mengikuti format **Conventional Commits** agar log mudah dibaca
  dan changelog bisa digenerate otomatis bila dibutuhkan.

---

## Struktur Branch

```
main                          ← production, selalu bersih
  └── feat/client-restyle     ← fitur baru
  └── fix/token-muted-color   ← bugfix atau koreksi token
  └── docs/git-workflow       ← perubahan dokumentasi saja
  └── refactor/card-component ← refactor tanpa perubahan fitur
  └── chore/deps-update       ← dependency/tooling update
```

### Prefix Branch

| Prefix | Kapan dipakai |
|---|---|
| `feat/` | Fitur baru atau perubahan fungsional (UI baru, endpoint baru, halaman baru) |
| `fix/` | Bugfix, koreksi visual, perbaikan token/style |
| `docs/` | Perubahan dokumen saja (Docs/, AGENTS.md, README.md) |
| `refactor/` | Restrukturisasi kode tanpa mengubah perilaku |
| `chore/` | Dependency update, tooling, konfigurasi build |

Nama branch: **lowercase, kata dipisah `-`**, spesifik tapi singkat.
Contoh: `feat/view-count-ip`, `fix/client-teal-cleanup`, `docs/design-tokens`.

---

## Alur Kerja Harian

### 1. Mulai pekerjaan baru

```bash
# Pastikan main lokal up-to-date
git checkout main
git pull origin main

# Buat branch kerja
git checkout -b feat/nama-fitur
```

### 2. Commit selama bekerja

Commit sesering yang masuk akal — lebih baik kecil dan sering daripada satu
commit besar di akhir. Setiap commit harus dalam kondisi project masih bisa
jalan (tidak ada broken import, tidak ada syntax error).

```bash
git add .
git commit -m "feat(client): hapus keyframes crt-on dan token teal"
```

### 3. Selesai — merge ke main

```bash
# Update main terbaru dulu (penting kalau ada perubahan lain)
git checkout main
git pull origin main

# Merge branch kerja
git merge feat/nama-fitur --no-ff
# --no-ff mempertahankan riwayat branch di log

# Push ke remote
git push origin main

# Hapus branch lokal yang sudah selesai
git branch -d feat/nama-fitur
```

---

## Format Commit Message

```
<type>(<scope>): <deskripsi singkat>

[body — opsional, bila perlu penjelasan lebih]
```

### Type

| Type | Kapan |
|---|---|
| `feat` | Fitur atau perubahan fungsional baru |
| `fix` | Bugfix |
| `docs` | Hanya dokumen |
| `style` | Perubahan CSS/visual tanpa mengubah logika |
| `refactor` | Restrukturisasi kode |
| `chore` | Dependency, tooling, konfigurasi |
| `test` | Unit test |

### Scope (opsional tapi dianjurkan)

Nama workspace yang terpengaruh: `client`, `blog`, `admin`, `server`,
`packages-ui`, `database`, `docs`, `root`.

### Contoh

```bash
# Satu scope
git commit -m "fix(client): hapus keyframes crt-on glitch scan-line"
git commit -m "feat(server): tambah endpoint view count dengan dedup IP"
git commit -m "style(packages-ui): rename color-muted ke abu #27272A"
git commit -m "docs(root): tambah panduan git workflow"

# Multi-scope (gunakan wildcard)
git commit -m "refactor(*): konsolidasi token surface ke background-surface"

# Dengan body
git commit -m "fix(client): ganti aksen teal ke prima orange

Menghapus 91 pemakaian #14B8A6 dan #00F5FF di globals.css Client.
Semua token accent diganti ke --color-prima (#FD8A34) agar konsisten
dengan Blog dan Admin. Lihat TODO-KONFIRMASI #1 dan #6."
```

---

## Menangani Uncommitted Changes Saat Harus Pindah Branch

Kalau ada perubahan yang belum siap di-commit tapi perlu pindah ke branch lain:

```bash
# Simpan sementara
git stash push -m "wip: deskripsi singkat"

# Pindah dan kerjakan hal lain
git checkout fix/nama-lain

# Kembali dan ambil stash
git checkout feat/nama-fitur
git stash pop
```

---

## Situasi Khusus

### Lanjut dari kondisi saat ini (banyak uncommitted changes di main)

Kondisi project saat ini: ada perubahan aktif di `main` yang belum di-commit
(perubahan `AGENTS.md`, `README.md`, file design-system baru). Cara migrasinya:

```bash
# 1. Stash semua perubahan yang ada
git stash push -m "wip: design-system restrukturisasi + agen docs"

# 2. Buat branch yang sesuai
git checkout -b docs/design-system-restructure

# 3. Ambil stash ke branch baru
git stash pop

# 4. Commit
git add .
git commit -m "docs(design-system): restrukturisasi modular dari DESIGN.md"

# 5. Merge ke main
git checkout main
git merge docs/design-system-restructure --no-ff
git push origin main
git branch -d docs/design-system-restructure
```

### Perbaikan kecil yang mendesak langsung di main (hotfix)

Kalau benar-benar tidak bisa menunggu (mis. typo di production yang langsung
kelihatan), buat branch `fix/hotfix-nama` dari main, kerjakan, merge, push.
Tetap tidak commit langsung ke main.

---

## Referensi Cepat

```bash
git checkout main && git pull origin main      # sinkron main
git checkout -b feat/nama                      # mulai branch baru
git add . && git commit -m "..."               # commit
git checkout main && git merge feat/nama --no-ff  # merge
git push origin main                           # push
git branch -d feat/nama                        # hapus branch lokal
```
