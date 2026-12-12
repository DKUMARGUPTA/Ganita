/* Generator test harness: runs every lesson/logic/gym generator hundreds of times
   and verifies structure (unique options, correct answer present) plus deep math
   correctness where the question text lets us recompute the expected answer. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const TPL = path.join(HERE, 'tpl');

const sandbox = {
  window: { I18N: { en: {} } },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  document: { getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {}, documentElement: { lang: 'en', dir: 'ltr' } },
  navigator: { languages: ['en'] },
  location: { hash: '' },
  addEventListener: () => {}, setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0,
  requestAnimationFrame: () => {}, console
};
sandbox.window.t = null;
vm.createContext(sandbox);
sandbox.window = sandbox; // expose helpers globally inside the context
sandbox.I18N = { en: JSON.parse(fs.readFileSync(path.join(HERE, 'i18n/en.json'), 'utf8')) };
const code = ['app-core.js', 'app-lessons.js', 'app-logic.js']
  .map(f => fs.readFileSync(path.join(TPL, f), 'utf8')).join('\n')
  + '\n;globalThis.__X__ = { LESSONS, LOGIC_GEN, GYM_TOPICS, LOGIC_TYPES, mkQ, ri, shuffle };';
vm.runInContext(code, sandbox, { filename: 'bundle' });
const X = sandbox.__X__;

let failures = 0, checks = 0;
const tally = {};
function fail(msg) { failures++; const k = msg.split(':')[0].slice(2); tally[k] = (tally[k] || 0) + 1; if (tally[k] <= 3) console.log('  ✗ ' + msg); }
function structCheck(q, tag) {
  checks++;
  if (!q || typeof q.q !== 'string' || !q.q.trim()) return fail(tag + ': empty question');
  if (!Array.isArray(q.opts) || q.opts.length < 2) return fail(tag + ': opts ' + JSON.stringify(q.opts));
  if (!q.opts.every(o => typeof o === 'string' && o.length > 0)) return fail(tag + ': non-string opts ' + JSON.stringify(q.opts));
  const set = new Set(q.opts);
  if (set.size !== q.opts.length) return fail(tag + ': DUPLICATE opts ' + JSON.stringify(q.opts) + ' ← ' + q.q);
  if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length)) return fail(tag + ': bad answer index ' + q.a);
  if (!q.exp || typeof q.exp !== 'string') return fail(tag + ': empty explanation');
}
const frac = s => { const m = /^(\d+)\/(\d+)$/.exec(s); return m ? [+m[1], +m[2]] : null; };
const feq = (f, p, q) => f && f[0] * q === f[1] * p;   // f == p/q ?
const val = s => { const f = frac(s); return f ? f[0] / f[1] : parseFloat(s); };

/* lessons: structure only (answers verified previously + audit) */
for (const L of X.LESSONS) for (let i = 0; i < 200; i++) L.gen().forEach((q, j) => structCheck(q, `L${L.id} q${j}`));

/* logic: structure + exp must mention the correct answer (except deduce yes/no) */
for (const type of Object.keys(X.LOGIC_GEN)) {
  const g = X.LOGIC_GEN[type];
  for (let i = 0; i < 300; i++) {
    const q = g();
    structCheck(q, 'logic.' + type);
    if (type !== 'deduce' && !q.exp.includes(q.opts[q.a])) fail('logic.' + type + ': exp missing answer "' + q.opts[q.a] + '" ← ' + q.exp);
    if (type === 'seq') {
      const nums = q.q.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
      if (nums.length !== 4) fail('logic.seq: parse ' + q.q);
    }
    if (type === 'cipher') {
      const m = /^If ([A-Z]+) is written as ([A-Z]+) \(each letter shifted (\d+) ahead\), how is ([A-Z]+) written\?$/.exec(q.q);
      if (!m) fail('logic.cipher: unparseable question ' + q.q);
      else {
        const k = +m[3];
        const enc = w => w.split('').map(ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + k) % 26) + 65)).join('');
        if (enc(m[1]) !== m[2]) fail('logic.cipher: encoding mismatch ' + q.q);
        if (q.opts[q.a] !== enc(m[4])) fail('logic.cipher: answer wrong ' + q.q + ' → ' + q.opts[q.a]);
      }
    }
  }
}

/* gym: structure + recompute the correct answer from the question text */
function gymSet(topic, tag, verify) {
  for (let s = 0; s < 60; s++) {
    const qs = topic.gen();
    if (qs.length !== 10) fail(tag + ': set size ' + qs.length);
    qs.forEach((q, j) => {
      structCheck(q, tag + ' q' + j);
      const bad = verify(q, tag + ' q' + j);
      if (bad) fail(bad);
    });
  }
}
gymSet(X.GYM_TOPICS.find(t => t.id === 'frac'), 'gym.frac', (q, tag) => {
  let m = /^(\d+)\/(\d+) \+ (\d+)\/(\d+)/.exec(q.q);
  if (m) { const s = +m[1] + +m[3], b = +m[2], g = (function gc(a, b2) { return b2 ? gc(b2, a % b2) : a; })(s, b);
    if (!feq(frac(q.opts[q.a]), s / g, b / g)) return tag + ': add wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  m = /^Which is larger: (\d+)\/(\d+) or (\d+)\/(\d+)\?/.exec(q.q);
  if (m) { const exp = Math.max(+m[1], +m[3]) + '/' + m[2];
    if (q.opts[q.a] !== exp) return tag + ': compare wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  m = /^(\d+)\/(\d+) of (\d+) = \?/.exec(q.q);
  if (m) { const exp = +m[1] * +m[3] / +m[2];
    if (val(q.opts[q.a]) !== exp) return tag + ': of wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  return tag + ': unparseable ' + q.q;
});
gymSet(X.GYM_TOPICS.find(t => t.id === 'lcm'), 'gym.lcm', (q, tag) => {
  const m = /^(LCM|HCF) of (\d+) and (\d+) = \?/.exec(q.q);
  if (!m) return tag + ': unparseable ' + q.q;
  const a = +m[2], b = +m[3];
  const g = (function gc(x, y) { return y ? gc(y, x % y) : x; })(a, b);
  const exp = m[1] === 'LCM' ? a * b / g : g;
  if (val(q.opts[q.a]) !== exp) return tag + ': wrong ← ' + q.q + ' → ' + q.opts[q.a] + ' (exp ' + exp + ')';
  return null;
});
gymSet(X.GYM_TOPICS.find(t => t.id === 'alg'), 'gym.alg', (q, tag) => {
  let m = /^Solve: (\d+)x \+ (\d+) = (\d+) → x = \?/.exec(q.q);
  if (m) { const exp = (+m[3] - +m[2]) / +m[1];
    if (!Number.isInteger(exp) || val(q.opts[q.a]) !== exp) return tag + ': wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  m = /^Solve: x ÷ (\d+) = (\d+) → x = \?/.exec(q.q);
  if (m) { const exp = +m[1] * +m[2];
    if (val(q.opts[q.a]) !== exp) return tag + ': wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  return tag + ': unparseable ' + q.q;
});
gymSet(X.GYM_TOPICS.find(t => t.id === 'geo'), 'gym.geo', (q, tag) => {
  let m = /^Area of a (\d+) × (\d+) rectangle = \?/.exec(q.q);
  if (m) { if (val(q.opts[q.a]) !== +m[1] * +m[2]) return tag + ': wrong ← ' + q.q; return null; }
  m = /^Perimeter of a (\d+) × (\d+) rectangle = \?/.exec(q.q);
  if (m) { if (val(q.opts[q.a]) !== 2 * (+m[1] + +m[2])) return tag + ': wrong ← ' + q.q; return null; }
  m = /^Area of a triangle with base (\d+) and height (\d+) = \?/.exec(q.q);
  if (m) { if (val(q.opts[q.a]) !== +m[1] * +m[2] / 2) return tag + ': wrong ← ' + q.q; return null; }
  return tag + ': unparseable ' + q.q;
});
gymSet(X.GYM_TOPICS.find(t => t.id === 'rat'), 'gym.rat', (q, tag) => {
  let m = /^Simplify the ratio (\d+) : (\d+)/.exec(q.q);
  if (m) { const a = +m[1], b = +m[2], g = (function gc(x, y) { return y ? gc(y, x % y) : x; })(a, b);
    if (q.opts[q.a] !== (a / g) + ':' + (b / g)) return tag + ': simplify wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  m = /^(\d+) rupees are divided between two friends in the ratio (\d+) : (\d+)\. What is the larger share\?/.exec(q.q);
  if (m) { const exp = Math.max(+m[2], +m[3]) * +m[1] / (+m[2] + +m[3]);
    if (!Number.isInteger(exp) || val(q.opts[q.a]) !== exp) return tag + ': divide wrong ← ' + q.q + ' → ' + q.opts[q.a];
    return null; }
  return tag + ': unparseable ' + q.q;
});
gymSet(X.GYM_TOPICS.find(t => t.id === 'dec'), 'gym.dec', (q, tag) => {
  let m = /^(\d+)\.(\d) \+ (\d+)\.(\d) = \?/.exec(q.q);
  if (m) { const exp = ((+m[1] * 10 + +m[2] + +m[3] * 10 + +m[4]) / 10).toFixed(1);
    if (q.opts[q.a] !== exp) return tag + ': add wrong ← ' + q.q + ' → ' + q.opts[q.a] + ' (exp ' + exp + ')';
    return null; }
  m = /^(\d+)(?:\.(\d))? ([×÷]) (10|100) = \?/.exec(q.q);
  if (m) { const val0 = m[2] ? (+m[1] * 10 + +m[2]) / 10 : +m[1];   /* the number as shown */
    const ops = { '×10': val0 * 10, '÷10': val0 / 10, '×100': val0 * 100, '÷100': val0 / 100 };
    const exp = ops[m[3] + m[4]];
    if (Math.abs(val(q.opts[q.a]) - exp) > 1e-9) return tag + ': shift wrong ← ' + q.q + ' → ' + q.opts[q.a] + ' (exp ' + exp + ')';
    return null; }
  m = /^(0\.\d+) of (\d+) = \?/.exec(q.q);
  if (m) { if (Math.abs(val(q.opts[q.a]) - parseFloat(m[1]) * +m[2]) > 1e-9) return tag + ': of wrong ← ' + q.q; return null; }
  return tag + ': unparseable ' + q.q;
});

console.log('tally:', JSON.stringify(tally));
console.log(failures === 0
  ? '✅ ALL GENERATORS PASS — ' + checks + ' structure checks + deep math verification, 0 failures'
  : '❌ ' + failures + ' FAILURES across ' + checks + ' checks');
process.exit(failures === 0 ? 0 : 1);
