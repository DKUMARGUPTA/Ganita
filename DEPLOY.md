# 🚀 eGanita Deploy Guide (Hindi)

Poora site ek static HTML file hai — koi backend, database ya build-step ki zaroorat NAHI hai.
Total time: GitHub + Vercel ke saath ~15 minute. Domain optional hai.

---

## Step 1 · GitHub par code daalo (5 min)

**GitHub Desktop / Terminal se:**

```bash
cd eganita-site
git init
git add .
git commit -m "eGanita multilingual math site v1"
```

Phir:
1. https://github.com/new par jao → Repository name: `eganita` → Public → **Create repository**
2. Terminal me (apne GitHub username se):

```bash
git branch -M main
git remote add origin https://github.com/<APNA-USERNAME>/eganita.git
git push -u origin main
```

> GitHub par push karne ke liye ek baar login chahiye —
> browser se https://github.com/settings/tokens → "Generate new token (classic)" → `repo` permission → token ko password ki tarah use karo,
> ya https://cli.github.com se `gh auth login` karo.

---

## Step 2 · Vercel par deploy (5 min) — FREE

**Sabse aasan tareeka (GitHub se import):**
1. https://vercel.com → **Sign up with GitHub**
2. **Add New… → Project** → apna `eganita` repo **Import** karo
3. Framework Preset: **Other** (kuch change karne ki zaroorat nahi — `vercel.json` ready hai)
4. **Deploy** dabao → 30 second me `https://eganita-<username>.vercel.app` link mil jayega ✅

**CLI se karna ho to:**

```bash
npm install -g vercel
cd eganita-site
vercel login      # browser me login
vercel --prod
```

> Har `git push` ke baad Vercel khud naya deploy bana dega.

---

## Step 3 · Domain purchase + connect (~10 min) — OPTIONAL

1. **Domain kharido** (kisi bhi registrar se — price current check kar lena, usually $10–14/saal .com ke liye):
   - Cloudflare Registrar (at-cost), Namecheap, GoDaddy, BigRock (.in sasta milta hai)
   - Example: `eganita.com` / `eganita.in` / `ganita.app`
2. **Vercel me add karo:** Project → **Settings → Domains → Add** → apna domain likho
3. Vercel 2 DNS records dikhayega — registrar ke DNS panel me daal do:

   | Type  | Name | Value                 |
   |-------|------|-----------------------|
   | A     | @    | `76.76.21.21`         |
   | CNAME | www  | `cname.vercel-dns.com`|

4. DNS propagate hone do (5 min – 4 ghante) → HTTPS certificate Vercel khud issue karega ✅

---

## Step 4 · Supabase (OPTIONAL — abhi ki zaroorat NAHI)

Site ka sab data `localStorage` me hai — **bina Supabase ke site poora chalta hai.**

Supabase sirf tab chahiye jab tum **global arena leaderboard** ya multi-device progress chahte ho:

1. https://supabase.com → **New project** (free tier) → region: Mumbai (ap-south-1)
2. **SQL Editor** → `supabase/schema.sql` ka poora code paste → **Run**
3. Left panel → **API** → `Project URL` + `anon key` copy — JS me leaderboard fetch/insert ke liye use hoga

> Ye project launch ke liye required nahi hai — phase 2 feature hai.

---

## Step 5 · Launch checklist ✅

- [ ] `index.html` locally kholkar sab 6 views check kiye (Home, Roadmap, Learn, Arena, Sutras, Languages)
- [ ] 2-3 language switch karke dekha (Hindi + Arabic/Urdu RTL)
- [ ] Mobile (375px) par overflow nahi hai
- [ ] GitHub push done
- [ ] Vercel deploy green + `.vercel.app` link khul raha hai
- [ ] (Optional) Domain DNS connected + HTTPS active
- [ ] WhatsApp/Twitter par link share karke og-preview check kiya

---

## Badme phase-2 ideas

- Global leaderboard (Supabase ready) + student accounts
- Zyada lessons (Geometry, Algebra tracks) aur 10+ nayi bhashayen (one JSON block each)
- PWA service-worker (installed app jaisa offline)
- Lesson videos / audio pronunciation in each language
