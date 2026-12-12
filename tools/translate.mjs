import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const DIR = '/home/z/my-project/scripts/i18n';
const src = JSON.parse(fs.readFileSync(DIR + '/en.json', 'utf8'));
const keys = Object.keys(src);
const only = process.argv[2] ? process.argv[2].split(',') : null;

// [code, English name for the prompt]
const TARGETS = [
  ['te','Telugu'], ['kn','Kannada'], ['ml','Malayalam'], ['ur','Urdu'],
  ['ar','Arabic'], ['fa','Persian (Farsi)'], ['he','Hebrew'], ['zh','Chinese (Simplified)'], ['ja','Japanese'],
  ['ko','Korean'], ['vi','Vietnamese'], ['th','Thai'], ['id','Indonesian'], ['fil','Filipino (Tagalog)'],
  ['tr','Turkish'], ['ru','Russian'], ['uk','Ukrainian'], ['es','Spanish'], ['pt','Portuguese'],
  ['fr','French'], ['de','German'], ['it','Italian'], ['sw','Swahili']
];

const HEAD = (name) => `You are a professional software localizer for a school mathematics website. Translate every VALUE of the JSON dictionary below from English into ${name}.

STRICT RULES:
1. Keep every JSON key EXACTLY unchanged. Do not add or remove keys.
2. Translate the values naturally for a school audience; keep them short, idiomatic UI strings.
3. Keep placeholders like {a} {b} {i} {n} {s} {c} {u} {x} exactly as they are.
4. NEVER alter digits (keep Western 0-9 digits even for Arabic/Urdu), math symbols or expressions: × ÷ − √ ² ³ % · → ✓, "9 − 4 = 5", "35²", "12.5%", "(−2) × (−3)", "100 − 46", "98 × 12 + 58 = 1234", "1001 = 7 × 11 × 13", "3 × 4 | 25", "(25 − 3) | 09", "1.2 × 0.8 = 0.96", "1 : 2", "13 | 824". Translate only the words around them.
5. A digit with an overline (like 5̄ in "5̄2") is a vinculum digit meaning "subtract this digit": keep the overline character exactly as it is.
6. Do NOT translate the brand name "eGanita" or Sanskrit terms (Nikhilam, Urdhva-Tiryagbhyam, Ekadhikena Purvena, Paravartya, Dhvajanka, samuccaya, vinculum, Nikhilam Navatashcaramam Dashatah).
7. Write values ONLY in ${name}.
8. Output ONLY the raw JSON object - no markdown fences, no commentary, no trailing text.

DICTIONARY:
`;

function placeholders(s) { return (s.match(/\{[a-z]\}/g) || []).sort().join(','); }

function callCLI(prompt, outJson) {
  execFileSync('/usr/local/bin/z-ai', ['chat', '-p', prompt, '-o', outJson],
    { timeout: 150000, maxBuffer: 32 * 1024 * 1024 });
  const raw = JSON.parse(fs.readFileSync(outJson, 'utf8'));
  return { txt: raw.choices[0]?.message?.content || '', finish: raw.choices[0]?.finish_reason || '' };
}

/* translate a list of keys; auto-split when output truncation breaks the JSON */
async function translateChunk(code, name, chunkKeys, depth) {
  const dict = {};
  for (const k of chunkKeys) dict[k] = src[k];
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const { txt, finish } = callCLI(HEAD(name) + JSON.stringify(dict, null, 1), '/tmp/tr-' + code + '.json');
      if (finish === 'length') throw new Error('TRUNCATED');
      let s = txt.trim().replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/, '').trim();
      const f = s.indexOf('{'), l = s.lastIndexOf('}');
      if (f < 0 || l <= f) throw new Error('no JSON found');
      const obj = JSON.parse(s.slice(f, l + 1));
      const problems = [];
      for (const k of chunkKeys) {
        const v = obj[k];
        if (typeof v !== 'string' || !v.trim()) { problems.push('missing:' + k); continue; }
        if (placeholders(src[k]) !== placeholders(v)) problems.push('ph:' + k);
      }
      if (problems.length) throw new Error(problems.slice(0, 8).join(' '));
      const out = {};
      for (const k of chunkKeys) out[k] = obj[k];
      return out;
    } catch (e) {
      const msg = e.message || String(e);
      console.log('  retry', code, chunkKeys.length + 'keys', 'attempt', attempt, '-', msg.slice(0, 100));
      if (msg === 'TRUNCATED') break;
      await new Promise(r => setTimeout(r, msg.includes('429') ? 30000 * attempt : 2000 * attempt));
    }
  }
  if (chunkKeys.length > 4) {
    const mid = Math.ceil(chunkKeys.length / 2);
    console.log('  split', code, chunkKeys.length, '->', mid, '+', chunkKeys.length - mid);
    const a = await translateChunk(code, name, chunkKeys.slice(0, mid), depth + 1);
    const b = await translateChunk(code, name, chunkKeys.slice(mid), depth + 1);
    if (a && b) return Object.assign(a, b);
  }
  return null;
}

async function translateOne([code, name]) {
  const out = DIR + '/' + code + '.json';
  const merged = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
  // language-level groups sized for the 4k completion cap (Dravidian scripts are token-heavy)
  const groups = [
    keys.filter(k => /^(nav|hero|stat)\./.test(k)),
    keys.filter(k => /^(how|map|why|lvl|rm)/.test(k)),
    keys.filter(k => /^(learn|arena)\./.test(k)),
    keys.filter(k => /^(sutras|langs|q\.|viz\.)/.test(k) || k === 'xp' || /^foot\./.test(k)),
    keys.filter(k => /^L([1-8])(t|s|r)$/.test(k)),
    keys.filter(k => /^L(9|1[0-6])(t|s|r)$/.test(k)),
    keys.filter(k => /^L([1-8])i$/.test(k)),
    keys.filter(k => /^L(9|1[0-6])i$/.test(k)),
    keys.filter(k => /^([su])\d{1,2}$/.test(k))
  ];
  const failed = [];
  for (const g of groups) {
    const need = g.filter(k => !merged[k] || merged[k] === src[k]);
    if (need.length === 0) continue;
    const r = await translateChunk(code, name, need, 0);
    if (r) Object.assign(merged, r); else failed.push(need.length);
  }
  for (const k of keys) if (!merged[k]) merged[k] = src[k];
  fs.writeFileSync(out, JSON.stringify(merged, null, 1), 'utf8');
  const enCount = keys.filter(k => merged[k] === src[k] && k !== 'xp').length;
  console.log(enCount === 0 ? 'OK' : 'PARTIAL', code, '- english leftovers:', enCount, failed.length ? 'failedChunks:' + failed.join(',') : '');
  return [code, enCount === 0 ? 'ok' : 'partial'];
}

async function main() {
  const list = only ? TARGETS.filter(t => only.includes(t[0])) : TARGETS;
  const results = [];
  let i = 0;
  async function worker() {
    while (i < list.length) {
      const item = list[i++];
      results.push(await translateOne(item));
    }
  }
  await Promise.all([worker(), worker()]);
  const fails = results.filter(r => r[1] === 'partial' || r[1] === 'fail');
  console.log('==== DONE ====');
  console.log('total:', results.length, 'issues:', fails.length, fails.map(f => f[0]).join(' ') || '-');
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
