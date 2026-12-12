# TODO-KONFIRMASI — Open Questions for User

> All items below are **contradictions between legacy docs and actual code**,
> or unverified specs. The new documents intentionally do not pick a side.
> Every item has evidence. Do not execute/resolve any item before the user answers.
>
> **Items #1–#7 resolved 2026-12-11.** Decisions #15–20 in `DECISIONS.md`.
> **Items #9, #10, #11, #13 resolved 2026-12-11.** Decisions #21–22 in `DECISIONS.md`.

---

## Pending implementation (answers confirmed, work not done yet)

### #8 — Language field per Oracle article
- **Decision:** language feature is needed. Keep field for future implementation (e.g. label "Written in EN").
- **Pending work:**
  - Add `language` field to `Post` model in `Database/prisma/schema.prisma`
  - Add migration
  - Add language label to Oracle article cards and article header

### #12 — View count on project cards
- **Decision:** implement with IP-based deduplication (one view per device/IP).
- **Pending work:**
  - New endpoint in Server: `POST /projects/:id/view` with IP dedup logic
  - Add `viewCount` field to `Project` model in Prisma
  - Add migration
  - Add view count label to Aether project cards

---

## Unverified document content

### #14 — Home/About/Contact section content
- Section order in `pages/aether.md` updated 2026-12-11 to reflect actual implementation status.
- **Pending:** as sections get implemented, verify each one against the spec in `pages/aether.md` and mark it as done.

---

## How to answer

Write your answer per number. After deciding:
1. Update `foundations/`, `components/`, `pages/` as needed.
2. Move decisions to `DECISIONS.md` (with date).
3. Remove answered items from this file.
