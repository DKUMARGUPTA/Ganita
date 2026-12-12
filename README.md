# 🌏 Ganita — Math Concepts in Every Language / हर भाषा में गणित

**Ganita (eGanita)** is a free, single-file math-concept academy built on the classical Vedic sutras — 16 visual lessons, 80 quiz checkpoints, a 12-drill speed arena and a sutra library, translated into **30 world languages** including four right-to-left scripts (Arabic, Urdu, Farsi, Hebrew). Plus the **Certificate Format Studio** — the checksum-bound Grand Certification specimen.

**Ganita (eGanita)** एक फ्री मैथ-कॉन्सेप्ट अकैडमी है — 16 विज़ुअल पाठ, 80 क्विज़ चेकपॉइंट, स्पीड एरेना और सूत्र लाइब्रेरी, सब कुछ **30 भाषाओं** में। एक ही HTML फाइल, बिना इंटरनेट भी चलती है, कोई tracking नहीं।

## 🌐 Live

- **GitHub Pages (auto-deploy on push):** https://dkumargupta.github.io/Ganita/ — the included workflow deploys on every push to `main`.
- **Vercel / Netlify / Cloudflare Pages:** import this repo — zero config (`vercel.json` included).
- Works offline: download `index.html`, open anywhere.

## ✨ Features

- 🌐 **30 languages, one click** — full UI + lesson titles, summaries, ideas & traps; RTL layout with math kept LTR (equations never mirror)
- 📖 **16 visual lessons** — ten-point circle, Nikhilam, criss-cross, vinculum, alligation, duplex, one-line division…
- 🧠 **80 quiz checkpoints** — 5 MCQs per lesson, generated fresh every attempt; 4/5 earns XP
- ⚡ **Speed Sprint Arena** — 12 timed drills × 3 difficulty grades, personal best saved locally
- 📿 **Sutra library** — all 16 sutras + 13 sub-sutras with glosses and "applied in lesson" tags
- 🪶 **One file, offline** — no accounts, no tracking, zero external requests

## 🚀 Run locally

```bash
# option 1 — just open it
open index.html            # macOS
xdg-open index.html        # Linux

# option 2 — tiny server
python3 -m http.server 8080
# → http://localhost:8080
```

## 🛠️ Edit / extend translations

Dictionaries live in `tools/i18n/<code>.json` (218 keys each; English fallback is automatic).

```bash
cd tools
node translate.mjs        # fill any strings still in English (uses z-ai CLI)
node build.mjs            # merge dictionaries into ../index.html
```

## 📦 Deploy

Full step-by-step guide (GitHub → Vercel → domain → optional Supabase): see **[DEPLOY.md](DEPLOY.md)**.

- **Vercel / Netlify / GitHub Pages / Cloudflare Pages** — all work with zero config; it is a static single file.
- **Supabase is optional** — the site stores progress in `localStorage` only. `supabase/schema.sql` is ready if you later want a global arena leaderboard.

## 📁 Structure

```
index.html            ← the whole site (self-contained)
certificate.html      ← Certificate Format Studio (Grand Certification spec, live preview)
verify.html           ← QR scan target — recomputes the checksum chain, VALID/TAMPERED verdict
supabase/schema.sql   ← optional leaderboard schema (RLS enabled)
tools/
  i18n/*.json         ← 30 language dictionaries (218 keys)
  tpl/                ← site template parts (head, views, app JS)
  build.mjs           ← merge dictionaries → index.html
  translate.mjs       ← resume incomplete translations (z-ai CLI)
```

## 📄 License

MIT — see [LICENSE](LICENSE).
