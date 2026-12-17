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
| **AETHER** | Portfolio pribadi | Cinematic technical. Efek lebih kaya diizinkan di sini saja |
| `Server` | NestJS, API terpusat | - |
| `Packages/*` | Shared UI, token, font | - |
| `Database` | Prisma + PostgreSQL (bukan workspace npm) | - |

> Nama folder workspace di disk bisa berbeda dari nama di atas. Cek `package.json`
> root (`workspaces`) sebelum membuat path. Folder bersifat case-sensitive di Docker/Linux.

Palet global: charcoal + electric blue/cyan. Font: ZZZ, Manrope, Cormorant Garamond,
IBM Plex Mono (aset global di `Packages/`). Nilai token **hanya** dari file token, bukan dari dokumen ini.

---

## 2. Aturan Keras (jangan dilanggar tanpa konfirmasi eksplisit user)

1. Web publik (ORACLE, AETHER) **tidak pernah** connect langsung ke database. Semua lewat `Server`.
2. **Warna selalu dari token.** Dilarang hardcode hex/rgb di komponen.
3. Tailwind v4 hanya untuk token warna dan tipografi dasar. Layout, spacing custom,
   posisi, animasi, breakpoint custom memakai **CSS Modules**. Ragu? Default CSS Modules.
4. Jangan rename folder workspace tanpa update `workspaces`, `docker-compose.yml`, dan Dockerfile.
5. Versi Next.js/React/Tailwind harus sama di semua workspace.
6. Item konfirmasi terbuka milik user: kerjakan hanya setelah jawaban eksplisit.
   Selisih dokumen vs kode dicatat, bukan dipilih sepihak.
7. Jangan menambah efek/kepadatan visual di ORACLE di luar yang diminta.
   Efek kaya hanya untuk AETHER.
8. **Aksi git sensitif dilarang.** Agent tidak boleh menjalankan perintah git yang mengubah
   riwayat, working tree, branch, atau remote. Semua itu dilakukan user sendiri.
   - **Boleh (read-only):** `git status`, `git diff`, `git log`, `git show`, `git blame`,
     `git branch` (hanya melihat daftar).
   - **Dilarang tanpa instruksi eksplisit user di pesan saat itu:** `git add`, `commit`,
     `push`, `pull`, `fetch`, `merge`, `rebase`, `reset`, `revert`, `cherry-pick`,
     `checkout`/`switch` (pindah atau buat branch), `restore`, `stash`, `clean`, `tag`,
     `branch -d/-D`, `remote`, `config`, serta aksi setara lewat CLI atau API lain
     (misalnya `gh pr create`, `gh release`).
   - **Tidak pernah dilakukan sekalipun diminta tersirat:** `push --force`, `reset --hard`,
     `clean -fd`, `--no-verify`, atau perintah lain yang menghapus pekerjaan atau melewati hook.
     Bila user memintanya, ingatkan risikonya dan minta konfirmasi ulang.
   - Izin yang diberikan sekali hanya berlaku untuk perintah yang disebut, bukan untuk sesi.
   - Bila tugas butuh aksi git, berhenti, jelaskan alasannya, dan berikan perintah yang
     perlu dijalankan user. Jangan menjalankannya sendiri.
   - Bila ada perubahan uncommitted yang bukan dari tugas ini, jangan disentuh, di-stash,
     atau di-revert. Laporkan saja.

---

## 3. Alur Wajib

1. Baca dokumen yang relevan (lihat router).
2. **Kirim TODO dan tunggu konfirmasi** sebelum eksekusi. Detail: `Docs/agents/workflow.md`.
3. Eksekusi sesuai ruang lingkup yang disetujui.
4. Verifikasi dengan `Docs/agents/done-checklist.md` sebelum menyatakan selesai.
   Tutup dengan daftar file yang berubah dan saran pesan commit (format Conventional Commits).
   Commit dilakukan user, bukan agent.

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
| Butuh tahu posisi pekerjaan terkini | `Docs/agents/state/CURRENT.md` |

## 5. Sumber Kebenaran

Bila konflik: (1) kode yang berjalan dan file token, (2) file ini,
(3) dokumen di `Docs/`. Selisih dilaporkan di laporan sesi dan dicatat ke
`Docs/agents/state/CURRENT.md`.

# Code Writing & Clean Code Guidelines

## Core Principles

Write clean, readable, and maintainable code. Prioritize clarity, consistency, and proper structure over unnecessary complexity or excessive explanations.

## 1. Comments & Documentation

- Avoid excessive or unnecessary comments in source code.
- Do not add comments that simply describe what the code already makes obvious.
- Do not explain every function, variable, condition, or statement through comments.
- Only add comments when the logic is genuinely complex, non-obvious, or requires important context.
- Use comments to explain **why something is done**, not merely **what the code does**.
- Preserve existing meaningful comments and documentation.
- Do not add redundant TODOs, decorative comments, or unnecessary section dividers.

## 2. Code Structure & Readability

- Maintain a clean, consistent, and logical code structure.
- Follow the existing project architecture, naming conventions, and formatting standards.
- Keep functions and components focused on a single responsibility.
- Avoid unnecessarily long functions, deeply nested conditions, and excessive abstractions.
- Separate concerns appropriately without overengineering.
- Use meaningful and descriptive names for variables, functions, components, and files.
- Maintain consistent indentation, spacing, and line breaks.
- Group related logic together and separate unrelated responsibilities.
- Avoid unnecessary one-liners when they reduce readability.

## 3. Implementation Discipline

- Prefer simple, efficient, and maintainable solutions.
- Avoid duplicate code and unnecessary dependencies.
- Do not introduce abstractions unless they provide practical value.
- Avoid modifying unrelated code or changing existing behavior without a clear reason.
- Reuse existing utilities, components, types, and project conventions whenever possible.
- Keep the implementation proportional to the actual requirements.

## 4. Final Quality Standard

Before considering an implementation complete:

- Ensure the code is properly formatted and easy to navigate.
- Remove unnecessary comments, unused imports, variables, and dead code.
- Check for duplicated logic and avoid unnecessary complexity.
- Ensure naming and structure remain consistent with the project.
- Verify that the implementation works as intended.

## Final Rule

**Write code that explains itself through its structure and naming. Keep comments minimal, meaningful, and intentional. Prioritize clean architecture, readability, and maintainability without overengineering.**