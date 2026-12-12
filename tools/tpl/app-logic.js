/* ===== logic lab: sequences · odd-one-out · letter ciphers · deduction ===== */
/* every generator returns { q, opts, a, exp, type } — opts unique, opts[a] correct */

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

const LOGIC = { on: false, q: null, solved: 0, total: 0, streak: 0 };
const LOGIC_TYPES = ["seq", "odd", "cipher", "deduce"];
const LOGIC_LABEL = { seq: "logic.tseq", odd: "logic.todd", cipher: "logic.tcipher", deduce: "logic.tdeduce" };

/* --- number sequences: AP, GP, squares, alternating --- */
function logicSeq() {
  const kind = ri(0, 3);
  let seq, next, exp;
  if (kind === 0) {
    const a = ri(3, 40), d = ri(2, 12);
    seq = [a, a + d, a + 2 * d, a + 3 * d]; next = a + 4 * d;
    exp = "Each term adds " + d + ": " + a + " → " + (a + d) + " → " + (a + 2 * d) + " → " + (a + 3 * d) + " + " + d + " = " + next + ".";
  } else if (kind === 1) {
    const a = ri(1, 4), r = ri(2, 3);
    seq = [a, a * r, a * r * r, a * r * r * r]; next = a * r * r * r * r;
    exp = "Each term multiplies by " + r + ": " + seq.join(" → ") + " → " + next + ".";
  } else if (kind === 2) {
    const n0 = ri(1, 8);
    seq = [n0 * n0, (n0 + 1) * (n0 + 1), (n0 + 2) * (n0 + 2), (n0 + 3) * (n0 + 3)];
    next = (n0 + 4) * (n0 + 4);
    exp = "Perfect squares: " + seq[0] + "=" + n0 + "², " + seq[1] + "=" + (n0 + 1) + "², " + seq[2] + "=" + (n0 + 2) + "², " + seq[3] + "=" + (n0 + 3) + "² → next " + (n0 + 4) + "² = " + next + ".";
  } else {
    const a = ri(2, 9), p = ri(3, 8), m = ri(1, p - 1);
    seq = [a, a + p, a + p - m, a + 2 * p - m]; next = a + 3 * p - m;
    exp = "The pattern alternates: +" + p + ", −" + m + ", +" + p + ", −" + m + ". " + seq.join(" → ") + " → " + next + ".";
  }
  const wrongs = uniqueNums(next, [next + 1, next - 1, next + (seq[1] - seq[0]), seq[3] + (seq[3] - seq[2]), next + 2]);
  return Object.assign(mkQ(seq.join(", ") + ", … ?", next, wrongs.slice(0, 3), exp), { type: "seq" });
}

/* --- odd one out: primes, squares, multiples of 3, parity --- */
function logicOdd() {
  let same, odd, exp;
  const kind = ri(0, 3);
  if (kind === 0) {
    same = shuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]).slice(0, 4);
    odd = shuffle([4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 21, 22, 25, 26])[ri(0, 13)];
    exp = same.join(", ") + " are all prime; " + odd + " is the only composite.";
  } else if (kind === 1) {
    same = shuffle([1, 4, 9, 16, 25, 36, 49, 64, 81, 100]).slice(0, 4);
    odd = shuffle([12, 20, 27, 32, 45, 50, 63, 72])[ri(0, 7)];
    exp = same.join(", ") + " are perfect squares; " + odd + " is not.";
  } else if (kind === 2) {
    same = shuffle([12, 15, 18, 21, 24, 27, 30, 33, 36]).slice(0, 4);
    odd = shuffle([13, 16, 19, 22, 25, 28, 31, 34, 35, 37])[ri(0, 9)];
    exp = same.join(", ") + " are all divisible by 3; " + odd + " is not.";
  } else {
    same = shuffle([8, 12, 14, 16, 18, 22, 24, 26, 28]).slice(0, 4);
    odd = shuffle([9, 13, 15, 17, 19, 21, 23, 25])[ri(0, 7)];
    exp = same.join(", ") + " are all even; " + odd + " is odd.";
  }
  const list = shuffle([String(odd)].concat(same.map(String)));
  const opts = shuffle([String(odd)].concat(shuffle(same).slice(0, 3).map(String)));
  return { q: t("logic.oddq") + "  " + list.join(",  "), opts: opts, a: opts.indexOf(String(odd)), exp: exp, type: "odd" };
}

/* --- letter cipher: shift encoding with wraparound --- */
function logicCipher() {
  const CW = ["cat", "dog", "sun", "pen", "bag", "cup", "fan", "jam", "key", "map", "hat", "run", "big", "red", "top", "lip", "win", "nut", "bed", "hen", "box", "zip"];
  const enc = (w, k) => w.split("").map(ch => String.fromCharCode(((ch.charCodeAt(0) - 97 + (k % 26) + 26) % 26) + 97).toUpperCase()).join("");
  const k = ri(1, 3);
  const src = CW[ri(0, CW.length - 1)];
  let tgt = CW[ri(0, CW.length - 1)];
  while (tgt === src) tgt = CW[ri(0, CW.length - 1)];
  const correct = enc(tgt, k);
  const wrongs = uniqueNums(correct, [enc(tgt, k + 1), enc(tgt, k - 1), tgt.toUpperCase(), enc(tgt, k + 2)]);
  const q = t("logic.cipherq", { w: src.toUpperCase(), e: enc(src, k), k: k, t: tgt.toUpperCase() });
  const opts = shuffle([correct].concat(wrongs.slice(0, 3)));
  return { q: q, opts: opts, a: opts.indexOf(correct), exp: tgt.toUpperCase() + " → each letter +" + k + ": " + tgt.split("").map(ch => ch.toUpperCase() + "→" + enc(ch, k)).join(" ") + " = " + correct + ".", type: "cipher" };
}

/* --- deduction: syllogism traps (fixed Yes/No order, like the divisibility lessons) --- */
function logicDeduce() {
  const PAIRS = [["logic.w1a", "logic.w1b"], ["logic.w2a", "logic.w2b"], ["logic.w3a", "logic.w3b"], ["logic.w4a", "logic.w4b"]];
  const pr = PAIRS[ri(0, 3)], nm = t(["logic.n1", "logic.n2", "logic.n3", "logic.n4"][ri(0, 3)]);
  const a = t(pr[0]), b = t(pr[1]);
  const yes = t("q.yes"), no = t("q.no");
  const kind = ri(0, 3);
  let q, ans, exp;
  if (kind === 0) {
    q = t("logic.d1", { a: a, b: b, n: nm });
    ans = 0;
    exp = t("logic.d1e", { a: a, b: b, n: nm });
  } else if (kind === 1) {
    q = t("logic.d2", { a: a, b: b, n: nm });
    ans = 1;
    exp = t("logic.d2e", { a: a, b: b, n: nm });
  } else if (kind === 2) {
    q = t("logic.d3", { a: a, b: b, n: nm });
    ans = 1;
    exp = t("logic.d3e", { a: a, b: b, n: nm });
  } else {
    q = t("logic.d4", { a: a, b: b, n: nm });
    ans = 1;
    exp = t("logic.d4e", { a: a, b: b, n: nm });
  }
  return { q: q, opts: [yes, no], a: ans, exp: exp, type: "deduce" };
}
const LOGIC_GEN = { seq: logicSeq, odd: logicOdd, cipher: logicCipher, deduce: logicDeduce };

/* --- lab flow: endless practice, instant feedback, +2 XP per correct --- */
function renderLogic() {
  const body = document.getElementById("logicBody");
  if (LOGIC.on) { renderLogicPlay(); return; }
  body.innerHTML = '<div class="card g" style="text-align:center;padding:26px"><div style="font-size:40px">🧠</div>' +
    '<h3 style="margin:6px 0">' + esc(t("logic.ready")) + "</h3>" +
    '<p style="color:var(--tx-soft);max-width:540px;margin:0 auto">' + esc(t("logic.readyp")) + "</p>" +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
    '<button class="btn amber" id="logicStart">' + esc(t("logic.start")) + "</button></div>" +
    (LOGIC.bestSeen ? '<div class="hand-note" style="margin-top:10px">🔥 ' + esc(t("logic.bestchip", { b: LOGIC.bestSeen })) + "</div>" : "") + "</div>";
  document.getElementById("logicStart").onclick = startLogic;
}
function startLogic() {
  LOGIC.on = true; LOGIC.solved = 0; LOGIC.total = 0; LOGIC.streak = 0;
  nextLogic();
}
function nextLogic() {
  const type = LOGIC_TYPES[ri(0, LOGIC_TYPES.length - 1)];
  LOGIC.q = LOGIC_GEN[type]();
  renderLogicPlay();
}
function renderLogicPlay() {
  const q = LOGIC.q;
  const body = document.getElementById("logicBody");
  body.innerHTML =
    '<div class="arena-hud">' +
    '<span class="hud-box">🧩 ' + esc(t("logic.solved", { c: LOGIC.solved, t: LOGIC.total })) + "</span>" +
    '<span class="hud-box">🔥 ' + esc(t("arena.streak")) + ': <b>' + LOGIC.streak + "</b></span>" +
    (LOGIC.bestSeen ? '<span class="hud-box">🏅 ' + esc(t("logic.bestchip", { b: LOGIC.bestSeen })) + "</span>" : "") + "</div>" +
    '<div style="margin:16px 0 8px"><span class="type-chip">' + esc(t(LOGIC_LABEL[q.type])) + "</span></div>" +
    '<div class="mono" style="direction:ltr;text-align:start;font-size:21px;font-weight:800;margin:12px 0">' + q.q + "</div>" +
    '<div style="display:grid;gap:8px;max-width:460px">' +
    q.opts.map((o, oi) => '<button class="quiz-opt" data-o="' + oi + '"><span class="mono">' + "ABCDEF"[oi] + '.</span> <span class="word">' + esc(o) + "</span></button>").join("") + "</div>" +
    '<div id="logicFb" style="margin-top:14px"></div>';
  document.querySelectorAll("#logicBody .quiz-opt").forEach(b => b.onclick = () => answerLogic(+b.dataset.o));
}
function answerLogic(oi) {
  const q = LOGIC.q;
  if (!q) return;
  const ok = oi === q.a;
  document.querySelectorAll("#logicBody .quiz-opt").forEach((b, j) => {
    b.disabled = true;
    if (j === q.a) b.classList.add("right");
    else if (j === oi && !ok) b.classList.add("wrong");
  });
  LOGIC.total++;
  if (ok) { LOGIC.solved++; LOGIC.streak++; addXP(2); }
  else LOGIC.streak = 0;
  if (LOGIC.bestSeen === undefined) LOGIC.bestSeen = S.lbest || 0;
  if (LOGIC.streak > (S.lbest || 0)) { S.lbest = LOGIC.streak; LOGIC.bestSeen = S.lbest; save(); }
  const fb = document.getElementById("logicFb");
  fb.innerHTML = (ok ? "✅ <b>" + esc(t("learn.right")) + "</b> " : "❌ <b>" + esc(t("learn.wrong")) + "</b> ") +
    '<span style="color:var(--tx-soft)">' + esc(q.exp) + "</span>" +
    '<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">' +
    '<button class="btn amber" id="logicNext">' + esc(t("logic.next")) + "</button>" +
    '<button class="btn paper sm" id="logicStop">' + esc(t("logic.stop")) + "</button></div>";
  document.getElementById("logicNext").onclick = nextLogic;
  document.getElementById("logicStop").onclick = () => { LOGIC.on = false; LOGIC.q = null; renderLogic(); };
}

/* ===== math gym: topic-wise timed-free test sets, 10 questions, per-topic best ===== */
const GYM = { topic: null, qs: [], picks: [], flags: [], submitted: false };
function gymFrac() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const kind = i % 3;
    if (kind === 0) {
      const b = ri(3, 12), a = ri(1, b - 1), c = ri(1, b - 1);
      const s = a + c, g = gcd(s, b), cor = s / g + "/" + (b / g);
      const wrongs = uniqueNums(cor, [s + "/" + b, (a + c) + "/" + (b + b), (s + 1) + "/" + b, s - 1 > 0 ? (s - 1) + "/" + b : (s + 2) + "/" + b]);
      out.push(mkQ(t("gym.fadd", { a: a, b: b, c: c }), cor, wrongs.slice(0, 3),
        a + "/" + b + " + " + c + "/" + b + " = " + s + "/" + b + (g > 1 ? " → reduce ÷" + g + " → " + cor + " (lowest terms)." : " — already in lowest terms.")));
    } else if (kind === 1) {
      const b = ri(3, 9);
      let a = ri(1, b - 1), c = ri(1, b - 1);
      while (c === a) c = ri(1, b - 1);
      const cor = Math.max(a, c) + "/" + b;
      const wrongs = uniqueNums(cor, [Math.min(a, c) + "/" + b, "equal", (b - Math.max(a, c)) + "/" + b]);
      out.push(mkQ(t("gym.fcmp", { a: a, b: b, c: c, d: b }), cor, wrongs.slice(0, 3),
        "Same denominator " + b + " → compare numerators: " + Math.max(a, c) + " > " + Math.min(a, c) + " → " + cor + " is larger."));
    } else {
      const d = ri(3, 9), k = ri(2, 9), p = ri(1, d - 1), n = d * k, cor = p * k;
      const wrongs = uniqueNums(cor, [p * (k + 1), n - p, k, cor + d]);
      out.push(mkQ(t("gym.fof", { p: p, d: d, n: n }), cor, wrongs.slice(0, 3),
        n + " ÷ " + d + " = " + k + " (one part) → " + p + " parts = " + p + " × " + k + " = " + cor + "."));
    }
  }
  return out;
}
function gymLcm() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const a = ri(2, 15), b = ri(2, 15), h = gcd(a, b), l = a * b / h;
    if (i % 2 === 0) {
      const wrongs = uniqueNums(l, [h, a * b, l + a, l - (l > h ? h : 1)].filter(x => x > 0));
      out.push(mkQ(t("gym.lcmq", { a: a, b: b }), l, wrongs.slice(0, 3),
        a + " = " + (a / h) + " × " + h + " · " + b + " = " + (b / h) + " × " + h + " → LCM = " + (a / h) + " × " + (b / h) + " × " + h + " = " + l + "."));
    } else {
      const wrongs = uniqueNums(h, [l, a, b - 1 > 0 ? b - 1 : b + 1, a - 1 > 0 ? a - 1 : a + 1]);
      out.push(mkQ(t("gym.hcfq", { a: a, b: b }), h, wrongs.slice(0, 3),
        "HCF of " + a + " and " + b + " is " + h + " (" + a + " = " + (a / h) + " × " + h + ", " + b + " = " + (b / h) + " × " + h + ")."));
    }
  }
  return out;
}
function gymAlg() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0) {
      const x = ri(1, 15), a = ri(2, 9), b = ri(1, 25), c = a * x + b;
      const wrongs = uniqueNums(x, [x + 1, x - 1 > 0 ? x - 1 : x + 2, c - b, x + 2]);
      out.push(mkQ(t("gym.algq", { a: a, b: b, c: c }), x, wrongs.slice(0, 3),
        a + "x = " + c + " − " + b + " = " + (c - b) + " → x = " + (c - b) + " ÷ " + a + " = " + x + "."));
    } else {
      const a = ri(2, 12), b = ri(2, 9), x = a * b;
      const wrongs = uniqueNums(x, [x + a, x - b > 0 ? x - b : x + 1, a, b]);
      out.push(mkQ(t("gym.algq2", { a: a, x: x, b: b }), x, wrongs.slice(0, 3),
        "x = " + b + " × " + a + " = " + x + ". Check: " + x + " ÷ " + a + " = " + b + " ✓"));
    }
  }
  return out;
}
function gymGeo() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const kind = i % 3;
    if (kind === 0) {
      const l = ri(2, 20), w = ri(2, 20), cor = l * w;
      const wrongs = uniqueNums(cor, [2 * (l + w), Math.floor(cor / 2) || cor + 1, cor + l, cor - w > 0 ? cor - w : cor + w]);
      out.push(mkQ(t("gym.area", { l: l, w: w }), cor, wrongs.slice(0, 3),
        "Area = " + l + " × " + w + " = " + cor + ". (" + 2 * (l + w) + " would be the perimeter.)"));
    } else if (kind === 1) {
      const l = ri(2, 25), w = ri(2, 25), cor = 2 * (l + w);
      const wrongs = uniqueNums(cor, [l * w, l + w, cor + 2, cor - 2 > 0 ? cor - 2 : cor + 4]);
      out.push(mkQ(t("gym.peri", { l: l, w: w }), cor, wrongs.slice(0, 3),
        "Perimeter = 2 × (" + l + " + " + w + ") = 2 × " + (l + w) + " = " + cor + ". (" + (l * w) + " would be the area.)"));
    } else {
      const b = ri(2, 24), h = ri(2, 20);
      const half = b * h % 2 === 0 ? b * h / 2 : (b + 1) * h / 2, base = b * h % 2 === 0 ? b : b + 1;
      const wrongs = uniqueNums(half, [base * h, half + base, Math.floor(half / 2) || half + 1, half + h]);
      out.push(mkQ(t("gym.tri", { b: base, h: h }), half, wrongs.slice(0, 3),
        "Triangle = ½ × base × height = ½ × " + base + " × " + h + " = " + half + ". The trap " + (base * h) + " forgets the ½."));
    }
  }
  return out;
}
function gymRat() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0) {
      const g = ri(2, 9);
      let p = ri(1, 8), q = ri(1, 8);
      while (gcd(p, q) > 1) q = ri(1, 8);   /* p:q must already be irreducible */
      const cor = p + ":" + q;
      const wrongs = uniqueNums(cor, [(p + 1) + ":" + q, p + ":" + (q + 1), (p + q) + ":" + q, p + ":" + (q + 2)]);
      out.push(mkQ(t("gym.simp", { a: p * g, b: q * g }), cor, wrongs.slice(0, 3),
        "Both " + (p * g) + " and " + (q * g) + " divide by " + g + " → " + p + " : " + q + "."));
    } else {
      const p = ri(1, 6), q = ri(1, 6), k = ri(2, 12), total = (p + q) * k;
      const cor = Math.max(p, q) * k;
      const wrongs = uniqueNums(cor, [Math.min(p, q) * k, cor + k, total - cor, Math.floor(total / 2) || cor + 1]);
      out.push(mkQ(t("gym.divq", { t: total, p: p, q: q }), cor, wrongs.slice(0, 3),
        "One part = " + total + " ÷ " + (p + q) + " = " + k + " → larger share (" + Math.max(p, q) + " parts) = " + cor + "."));
    }
  }
  return out;
}
function gymDec() {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const kind = i % 3;
    if (kind === 0) {
      const a1 = ri(1, 40), a2 = ri(1, 9), b1 = ri(1, 40), b2 = ri(1, 9);
      const s = (a1 * 10 + a2 + b1 * 10 + b2) / 10, cor = s.toFixed(1);
      const misalign = (a1 + b1) + "." + ((a2 + b2) % 10);
      const wrongs = uniqueNums(cor, [misalign !== cor ? misalign : (s + 1).toFixed(1), (s + 0.1).toFixed(1), (s - 0.1).toFixed(1), (s + 1).toFixed(1)]);
      out.push(mkQ(a1 + "." + a2 + " + " + b1 + "." + b2 + " = ?", cor, wrongs.slice(0, 3),
        "Add tenths: " + a2 + " + " + b2 + " = " + (a2 + b2) + " → align the decimal point → " + cor + "."));
    } else if (kind === 1) {
      const n = ri(11, 99), m = ri(1, 9), p = ri(1, 4);
      const nm = n * 10 + m;   /* the number n.m expressed in tenths — keeps the math exact */
      let qtxt, cor, pool, why;
      if (p === 1) {
        qtxt = n + " × 10 = ?"; cor = String(n * 10);
        pool = [n * 100, n, n * 10 + 10, n * 10 - 10 > 0 ? n * 10 - 10 : n * 10 + 20];
        why = "×10 moves the decimal point one place right → " + cor + ".";
      } else if (p === 2) {
        qtxt = n + "." + m + " ÷ 10 = ?"; cor = String(nm / 100);
        pool = [nm, nm / 10, nm / 1000, nm / 100 + 0.1];
        why = "÷10 moves the decimal point one place left → " + cor + ". (" + nm / 10 + " forgot to divide at all.)";
      } else if (p === 3) {
        qtxt = n + "." + m + " × 100 = ?"; cor = String(nm * 10);
        pool = [nm, nm * 100, nm / 10, nm * 10 + 100];
        why = "×100 moves the decimal point two places right → " + cor + ". (" + nm + " moved it only one.)";
      } else {
        qtxt = n + "." + m + " ÷ 100 = ?"; cor = String(nm / 1000);
        pool = [nm / 100, nm / 10, nm / 10000, nm / 1000 + 0.001];
        why = "÷100 moves the decimal point two places left → " + cor + ". (" + nm / 100 + " moved it only one.)";
      }
      const wrongs = uniqueNums(String(cor), pool.map(String));
      out.push(mkQ(qtxt, cor, wrongs.slice(0, 3), why));
    } else {
      const n = ri(1, 12) * 4, p = [0.5, 0.25, 0.75][ri(0, 2)], cor = n * p;
      const wrongs = uniqueNums(String(cor), [String(n / 2), String(cor + n / 4), String(cor - n / 4 > 0 ? cor - n / 4 : cor + n / 2), String(n)]);
      out.push(mkQ(t("gym.dof", { p: p, n: n }), String(cor), wrongs.slice(0, 3),
        p + " × " + n + " = " + cor + (p === 0.5 ? " (half)" : p === 0.25 ? " (half of the half)" : " (three quarters)")));
    }
  }
  return out;
}
const GYM_TOPICS = [
  { id: "frac", label: "gym.frac", gen: gymFrac },
  { id: "lcm", label: "gym.lcm", gen: gymLcm },
  { id: "alg", label: "gym.alg", gen: gymAlg },
  { id: "geo", label: "gym.geo", gen: gymGeo },
  { id: "rat", label: "gym.rat", gen: gymRat },
  { id: "dec", label: "gym.dec", gen: gymDec }
];

function renderGym() {
  const body = document.getElementById("gymBody");
  if (GYM.topic) { renderGymPlay(); return; }
  body.innerHTML = '<div class="sec-head" style="margin-top:0"><span>🏋️</span> ' + esc(t("gym.choose")) + "</div>" +
    '<div class="pick-row">' + GYM_TOPICS.map(tp =>
      '<button class="pick' + (GYM.sel === tp.id ? " on" : "") + '" data-t="' + tp.id + '">' + esc(t(tp.label)) + "</button>").join("") + "</div>" +
    '<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center">' +
    '<button class="btn amber" id="gymStart">' + esc(t("gym.start")) + "</button>" +
    (GYM.sel && S.gym && S.gym[GYM.sel] !== undefined ? '<span class="chip ok">🏅 ' + esc(t("gym.bestchip", { t: t(GYM_TOPICS.find(x => x.id === GYM.sel).label), b: S.gym[GYM.sel] })) + "</span>" : "") + "</div>" +
    '<p style="color:var(--tx-soft);font-size:14px;margin-top:12px">' + esc(t("gym.note")) + "</p>";
  document.querySelectorAll("#gymBody .pick").forEach(b => b.onclick = () => { GYM.sel = b.dataset.t; renderGym(); });
  document.getElementById("gymStart").onclick = () => {
    if (!GYM.sel) GYM.sel = "frac";
    const tp = GYM_TOPICS.find(x => x.id === GYM.sel);
    GYM.topic = tp; GYM.qs = tp.gen(); GYM.picks = new Array(10).fill(null); GYM.flags = new Array(10).fill(false); GYM.submitted = false;
    renderGymPlay();
  };
}
function renderGymPlay() {
  const body = document.getElementById("gymBody");
  const answered = GYM.flags.filter(Boolean).length;
  body.innerHTML = '<div class="arena-hud">' +
    '<span class="hud-box">📚 ' + esc(t(GYM.topic.label)) + "</span>" +
    '<span class="hud-box">✅ ' + esc(t("gym.answered", { n: answered })) + "/10</span>" +
    '<button class="btn danger sm" id="gymBack" style="margin-left:auto">' + esc(t("gym.change")) + "</button></div>" +
    GYM.qs.map((q, qi) =>
      '<div class="card" style="margin:12px 0" id="gy' + qi + '"><div style="font-size:12px;font-weight:800;color:var(--tx-soft);margin-bottom:6px">' +
      esc(t("learn.of", { i: qi + 1, n: 10 })) + '</div><div class="mono" style="direction:ltr;text-align:start;font-size:19px;font-weight:800;margin-bottom:8px">' + q.q + "</div>" +
      q.opts.map((o, oi) => '<button class="quiz-opt' + (GYM.flags[qi] && GYM.picks[qi] === oi ? " sel" : "") + '" data-q="' + qi + '" data-o="' + oi + '"><span class="mono">' + "ABCDEF"[oi] + '.</span> <span class="word">' + esc(o) + "</span></button>").join("") +
      '<div class="qexp" style="display:none"></div></div>').join("") +
    '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">' +
    '<button class="btn amber" id="gymSubmit"' + (answered === 10 ? "" : " disabled") + ">" + esc(t("gym.finish")) + "</button></div>" +
    '<div id="gymResult"></div>';
  document.querySelectorAll("#gymBody .quiz-opt").forEach(b => b.onclick = () => {
    const qi = +b.dataset.q, oi = +b.dataset.o;
    if (GYM.submitted || GYM.flags[qi]) return;
    GYM.picks[qi] = oi; GYM.flags[qi] = true;
    renderGymPlay();
  });
  document.getElementById("gymBack").onclick = () => { GYM.topic = null; renderGym(); };
  const sub = document.getElementById("gymSubmit");
  if (sub && answered === 10) sub.onclick = gymSubmit;
}
function gymSubmit() {
  if (GYM.submitted) return;
  GYM.submitted = true;
  let correct = 0;
  GYM.qs.forEach((q, qi) => {
    const card = document.getElementById("gy" + qi);
    const ok = GYM.picks[qi] === q.a;
    if (ok) correct++;
    card.querySelectorAll(".quiz-opt").forEach((b, j) => {
      b.disabled = true;
      if (j === q.a) b.classList.add("right");
      else if (j === GYM.picks[qi] && !ok) b.classList.add("wrong");
    });
    const exp = card.querySelector(".qexp");
    exp.style.display = "";
    exp.innerHTML = (ok ? "✅ <b>" + esc(t("learn.right")) + "</b> " : "❌ <b>" + esc(t("learn.wrong")) + "</b> ") + esc(q.exp);
  });
  S.gym = S.gym || {};
  const prev = S.gym[GYM.topic.id] || 0;
  const isBest = correct > prev;
  if (isBest) S.gym[GYM.topic.id] = correct;
  addXP(correct); save();
  document.getElementById("gymSubmit").disabled = true;
  document.getElementById("gymResult").innerHTML =
    '<div class="card ' + (correct >= 8 ? "g" : correct >= 5 ? "y" : "") + '" style="text-align:center;margin-top:14px"><div style="font-size:36px">' + (correct >= 8 ? "🏆" : "💪") + "</div>" +
    "<h3 style=\"font-size:22px;margin:4px 0\">" + esc(t("gym.result", { c: correct, n: 10 })) + "</h3>" +
    '<p style="color:var(--tx-soft)">⚡ +' + correct + " XP" + (isBest ? " · 🎉 " + esc(t("gym.newbest", { t: t(GYM.topic.label) })) : "") + "</p>" +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap">' +
    '<button class="btn amber sm" id="gymAgain">' + esc(t("gym.again")) + "</button>" +
    '<button class="btn paper sm" id="gymChange2">' + esc(t("gym.change")) + "</button></div></div>";
  document.getElementById("gymAgain").onclick = () => {
    GYM.qs = GYM.topic.gen(); GYM.picks = new Array(10).fill(null); GYM.flags = new Array(10).fill(false); GYM.submitted = false;
    renderGymPlay();
  };
  document.getElementById("gymChange2").onclick = () => { GYM.topic = null; renderGym(); };
}
function initLogic() { LOGIC.bestSeen = S.lbest || 0; }
function initGym() { GYM.sel = null; }
