# 🌏 Ganita — Math Concepts in Every Language / हर भाषा में गणित

**Ganita (eGanita)** is a free, single-file math-concept academy built on the classical Vedic sutras — 16 visual lessons, 80 quiz checkpoints, a 12-drill speed arena, a **Logic Lab** (sequences, odd-one-out, letter ciphers, syllogism traps), a 6-topic **Math Gym** and a sutra library, translated into **30 world languages** including four right-to-left scripts (Arabic, Urdu, Farsi, Hebrew). Then prove everything in the proctored **Grand Exam** and print it with the **Certificate Format Studio** — the checksum-bound Grand Certification specimen.

**Ganita (eGanita)** एक फ्री मैथ-कॉन्सेप्ट अकैडमी है — 16 विज़ुअल पाठ, 80 क्विज़ चेकपॉइंट, स्पीड एरेना, लॉजिक लैब, गणित जिम और सूत्र लाइब्रेरी, सब कुछ **30 भाषाओं** में। एक ही HTML फाइल, बिना इंटरनेट भी चलती है, कोई tracking नहीं।

## 🌐 Live

- **GitHub Pages (auto-deploy on push):** https://dkumargupta.github.io/Ganita/ — the included workflow deploys on every push to `main`.
- **Vercel / Netlify / Cloudflare Pages:** import this repo — zero config (`vercel.json` included).
- Works offline: download `index.html`, open anywhere.

## ✨ Features

- 🌐 **30 languages, one click** — full UI + lesson titles, summaries, ideas & traps; RTL layout with math kept LTR (equations never mirror)
- 📖 **16 visual lessons** — ten-point circle, Nikhilam, criss-cross, vinculum, alligation, duplex, one-line division…
- 🧠 **80 quiz checkpoints** — 5 MCQs per lesson, generated fresh every attempt; 4/5 earns XP
- ⚡ **Speed Sprint Arena** — 12 timed drills × 3 difficulty grades, personal best saved locally
- 🧩 **Logic Lab** — endless reasoning puzzles: number sequences, odd-one-out, letter codes, syllogism traps — streaks + instant explanations
- 🏋️ **Math Gym** — six topic gyms (fractions, LCM & HCF, algebra, geometry, ratio, decimals): 10-question sets, per-topic bests, every answer explained
- 🏆 **Grand Exam** — unlocks when all 16 lessons are proven; 16 questions, 8 minutes, pass at 75%; tab-switches cost integrity; a pass feeds the Certificate Studio
- 📿 **Sutra library** — all 16 sutras + 13 sub-sutras with glosses and "applied in lesson" tags
- 🪶 **One file, offline** — no accounts, no tracking, zero external requests (CSP-enforced); installable PWA with an optional offline service worker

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

Dictionaries live in `tools/i18n/<code>.json` (319 keys each; English fallback is automatic).

```bash
cd tools
node translate.mjs        # fill any strings still in English (uses z-ai CLI)
node build.mjs            # merge dictionaries into ../index.html
node test-gens.mjs        # verify every question generator (structure + math), ~21k checks
python3 make_assets.py    # regenerate og.png + PWA icons
```

## 📦 Deploy

Full step-by-step guide (GitHub → Vercel → domain → optional Supabase): see **[DEPLOY.md](DEPLOY.md)**.

- **Vercel / Netlify / GitHub Pages / Cloudflare Pages** — all work with zero config; it is a static single file.
- **Supabase is optional** — the site stores progress in `localStorage` only. `supabase/schema.sql` is ready if you later want a global arena leaderboard.

## 📁 Structure

```
index.html            ← the whole academy (self-contained SPA: lessons, exam, arena, logic, gym)
certificate.html      ← Certificate Format Studio (Grand Certification spec, live preview, earned-result loader)
verify.html           ← QR scan target — recomputes the checksum chain, VALID/TAMPERED verdict
privacy.html          ← plain-words privacy & terms (nothing is collected)
sw.js + manifest.json ← optional PWA offline cache (same-origin only)
og.png, icons/        ← social card + PWA icons (tools/make_assets.py)
supabase/schema.sql   ← optional leaderboard schema (RLS enabled)
tools/
  i18n/*.json         ← 30 language dictionaries (319 keys)
  tpl/                ← site template parts (head, views, app JS)
  build.mjs           ← merge dictionaries → index.html
  test-gens.mjs       ← generator test harness (structure + deep math verification)
  translate.mjs       ← resume incomplete translations (z-ai CLI)
```

## 📄 License

MIT — see [LICENSE](LICENSE).
