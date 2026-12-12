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
3. **Issuance flow integration.** Grand Exam completion (score ≥ 75, integrity ≥ 50, all gates
   server-verified) should auto-fill the certificate — never let the learner type their own
   score into an earned certificate.
4. **Exam integrity.** Quiz/exam gates currently run client-side; move attempt validation
   (timing, randomized question seeds, XP awards) behind an API so progression can't be
   patched from devtools.
5. **Finish translations.** 28/30 languages complete; `th` (217 strings), `fil` (32) and 21
   strings across 7 languages pending — run `node tools/translate.mjs th,fil` when the API
   quota resets. Missing strings fall back to English (no blanks).

## P2 — Polish & scale

6. **Custom domain** (eganita.com) on GitHub Pages or Vercel — update `VERIFY_URL` in
   `certificate.html` (single constant) when the domain lands, so QRs point at it.
7. **og:image** — a 1200×630 preview card for WhatsApp/social sharing of both pages.
8. **PWA/offline** — the site works offline as a downloaded file; a tiny service worker +
   manifest would make the *hosted* version installable and offline-capable too.
9. **Privacy & terms pages** — one static page each; the site is already tracker-free.
10. **Leaderboard hardening** — when Supabase goes live: rate-limit writes, validate scores
    server-side, add an abuse cooldown.
11. **Backups** — XP/progress is localStorage-only; add export/import (JSON file) in settings.
12. **Monitoring** — a free uptime ping on the Pages URL; optional lightweight error tracking.

## Verification log (this repo)

- Reed–Solomon verified against `reedsolo`; format bits + dark module verified against a
  decode-validated reference matrix (python `qrcode`); zigzag placement self-checked bit-exact
  (1383 data cells + 7 remainder for v6, 1936 + 0 for v8).
- End-to-end: browser-rendered canvas → jsQR → exact URL match, 4/4 cases.
- `verify.html`: 7 verdict paths tested, mobile 375 px clean, zero console errors.
