# 🚀 Production Readiness — Ganita

Logical fixes needed to take this from "working demo" to "production", prioritized.
✅ = done in this repo · 🔜 = next step · 💡 = later

## P0 — Correctness (done)

- ✅ **Scannable QR on certificates** — the original "verification matrix" was decorative
  (hash bits + finder-like squares; no encoding, timing or format info — scanners could never
  read it). Replaced with a real ISO/IEC 18004 QR encoder (byte mode, versions 1–10, ECC level
  M with L fallback, 8-mask penalty selection, Reed–Solomon over GF(256)) drawn on a forced
  white panel so it stays scanner-safe in every theme, including Midnight.
  Verified end-to-end: rendered canvas → independent decoders (OpenCV + jsQR) → exact URL match
  for default / 39-char name (v8) / Midnight theme / preview mode.
- ✅ **verify.html** — the QR scan target. Recomputes the FNV-1a chain from the payload in the
  URL and compares with the printed ID: `✅ VALID`, `✗ TAMPERED`, `🎁 SAMPLE`, `✗ invalid format`,
  plus a ⚠ warning when fields violate issuance rules (score < 75 / integrity < 50) even if the
  checksum matches. Manual form for damaged/printed certificates.
- ✅ **Honest security copy** — page copy no longer claims a "secret salt" or a signed ledger
  that doesn't exist; the checksum is described as tamper-*evidence*, which is what it is.

## P1 — Trust & issuance (next)

1. **Server-side ledger (the real anti-forgery step).** The FNV salt ships in client source, so
   anyone can mint an ID for any payload — the checksum proves *consistency*, not *authority*.
   Next step: when the Grand Exam is completed, the server inserts `{id, payload, exam_attempt}`
   into a ledger table (schema ready in `supabase/schema.sql` — add a `certificates` table) and
   `verify.html` checks the ledger first, falling back to checksum-only verification offline.
2. **Signed payloads.** Sign the payload server-side (Ed25519) and put the signature in the QR
   (`…&sig=…`). Then verification is cryptographic, not just checksum equality, and the salt
   stops mattering.
3. ✅ **Issuance flow, client-side edition.** The Academy now has a real **Grand Exam** view:
   locked until all 16 lessons are proven, 16 questions (one per lesson), 8-minute timer,
   pass at 75% with integrity penalised 15% per tab-hide, answer review, retry. A pass is
   stored (`eganita_state.exam`) and the Certificate Studio offers a "Load Grand Exam result"
   button — score/date/integrity come from the attempt, only the name is typed by the
   recipient. The server-side version (1–2) still supersedes this.
4. **Exam integrity, server-side.** The exam's proctoring (tab-hide penalties, question
   randomness, XP awards) runs client-side and is honest-by-design but not tamper-proof;
   move attempt validation behind an API when the ledger lands.
5. **Finish translations.** The 24 exam strings ship in English + Hindi; other languages fall
   back to English (no blanks) — run `node tools/translate.mjs` for the full set when the API
   quota resets. Missing strings never render empty.

## P2 — Polish & scale

6. **Custom domain** (eganita.com) on GitHub Pages or Vercel — update `VERIFY_URL` in
   `certificate.html` (single constant) and the `og:url`/`og:image` meta tags when the domain
   lands, so QRs and social previews point at it.
7. ✅ **og:image** — `og.png` (1200×630, `tools/make_assets.py`) linked from all pages with
   `twitter:card`; regenerate after a rebrand.
8. ✅ **PWA/offline** — `manifest.json` + `icons/` + `sw.js` (cache-first, same-origin only,
   versioned cache). Installable on https; silently skipped on http/localhost.
9. ✅ **Privacy & terms** — one plain-words page (`privacy.html`) covering zero-collection,
   the three localStorage keys, children-safety and terms of use; linked from the footer.
10. **Leaderboard hardening** — when Supabase goes live: rate-limit writes, validate scores
    server-side, add an abuse cooldown.
11. **Backups** — XP/progress is localStorage-only; add export/import (JSON file) in settings.
12. **Monitoring** — a free uptime ping on the Pages URL; optional lightweight error tracking.
13. **Translations** — exam/logic/gym strings ship in English + Hindi; the other 28 languages
    fall back to English (never blank). `node tools/translate.mjs` fills the rest when the API
    quota allows; `node tools/test-gens.mjs` (≈21k checks) must pass after any generator edit.

## Verification log (this repo)

- Reed–Solomon verified against `reedsolo`; format bits + dark module verified against a
  decode-validated reference matrix (python `qrcode`); zigzag placement self-checked bit-exact
  (1383 data cells + 7 remainder for v6, 1936 + 0 for v8).
- End-to-end: browser-rendered canvas → jsQR → exact URL match, 4/4 cases.
- `verify.html`: 7 verdict paths tested, mobile 375 px clean, zero console errors.
- Full-site audit: CSP enforced (cross-origin fetch blocked, zero external requests), tampered
  localStorage sanitized, quiz no longer completable by skipping questions, arena rejects
  `"12abc"`, 404 redirect fixed for project-pages path, Grand Exam pass/fail/abandon/retake
  tested, earned-result bridge into the Certificate Studio tested, mobile 375 px clean on all
  four pages, RTL verified for Arabic, Hindi UI verified.
- Generator harness `tools/test-gens.mjs`: ≈21k checks over all 16 lesson generators, 4 logic
  types and 6 gym topics — structure (unique options, answer present, explanation) plus deep
  math verification (recomputes every gym answer from the question text, decodes every cipher).
  Catches duplicates and wrong answers before deploy; must pass before any generator change.
