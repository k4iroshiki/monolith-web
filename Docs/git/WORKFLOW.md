# Git Workflow — Monolith Web

> Panduan branching dan commit untuk solo developer. Tujuannya satu: `main`
> selalu dalam kondisi bersih dan bisa di-deploy kapan saja.

---

## Branch Tetap

```
main      ← production. Hanya menerima merge dari staging.
staging   ← integrasi aktif. Tempat semua pekerjaan harian dikumpulkan
            sebelum naik ke main.
```

**Aturan satu-satunya:** jangan commit langsung ke `main`. Semua perubahan
masuk lewat `staging`, baik secara langsung maupun via feature branch.

---

## Alur Kerja Harian (Sebagian Besar Pekerjaan)

Untuk perubahan rutin — style, komponen, konten, bugfix kecil, update dokumen —
commit langsung ke `staging` sudah cukup.

```bash
git checkout staging
git pull origin staging

# ... kerjakan perubahan ...

git add .
git commit -m "fix(aether): ganti warna border card development"

git push origin staging
```

Tidak perlu buat branch baru untuk setiap perubahan kecil.

---

## Feature Branch (Opsional, untuk Isolasi)

Buat feature branch hanya kalau pekerjaan membutuhkan isolasi nyata:

- Fitur besar yang butuh beberapa sesi kerja dan belum siap masuk staging
- Eksperimen yang mungkin tidak jadi dipakai
- Perubahan yang menyentuh banyak file sekaligus dan berisiko conflict

```bash
# Dari staging (bukan main)
git checkout staging
git checkout -b feat/view-count-ip

# ... kerjakan ...

git checkout staging
git merge feat/view-count-ip --no-ff
git push origin staging
git branch -d feat/view-count-ip
```

Kalau ternyata tidak jadi, branch cukup dihapus tanpa efek ke staging atau main.

---

## Naik ke Production (staging → main)

Lakukan ini kalau staging sudah stabil dan siap deploy:

```bash
git checkout main
git pull origin main
git merge staging --no-ff -m "release: <deskripsi singkat perubahan>"
git push origin main
```

Tidak ada aturan kapan harus naik ke main — bisa setelah satu fitur besar
selesai, atau setelah beberapa perubahan kecil terkumpul.

---

## Setup Awal (sekali saja)

Kalau branch `staging` belum ada di remote:

```bash
git checkout -b staging
git push origin staging
```

---

## Format Commit Message

```
<type>(<scope>): <short description>
```

### Type

| Type | When |
|---|---|
| `feat` | New feature or functional change |
| `fix` | Bug fix or visual correction |
| `style` | CSS/visual change with no logic impact |
| `refactor` | Code restructuring, no behavior change |
| `docs` | Documentation only |
| `chore` | Dependency, tooling, config |

### Scope (optional, recommended)

Workspace yang terpengaruh: `aether`, `oracle`, `atlas`, `server`, `packages-ui`,
`database`, `docs`, `root`.

### Examples

```bash
git commit -m "fix(aether): replace teal border with prima orange on card hover"
git commit -m "feat(server): add view count endpoint with IP dedup"
git commit -m "style(packages-ui): update badge resolved color to indigo"
git commit -m "docs: update tokens.md after Blok A cleanup"
git commit -m "chore(root): update next.js to 15.3.4 across all workspaces"
```

---

## Referensi Cepat

```bash
# Kerja harian
git checkout staging && git pull origin staging
git add . && git commit -m "..."
git push origin staging

# Feature branch (kalau perlu isolasi)
git checkout staging && git checkout -b feat/nama
# ... selesai ...
git checkout staging && git merge feat/nama --no-ff
git push origin staging && git branch -d feat/nama

# Naik ke production
git checkout main && git merge staging --no-ff -m "release: ..."
git push origin main
```
