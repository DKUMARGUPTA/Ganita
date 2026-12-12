/* ===== sutras ===== */
/* [code, Sanskrit name, applied-in lesson ids] — gloss comes from i18n keys */
const SUTRAS = [
  ["s1","Ekadhikena Purvena","L10 · L14"],
  ["s2","Nikhilam Navatashcaramam Dashatah","L3 · L6 · L8 · L9"],
  ["s3","Urdhva-Tiryagbhyam","L6 · L11 · L14"],
  ["s4","Paravartya Yojayet","L16"],
  ["s5","Sunyam Samyasamuccaye",""],
  ["s6","(Anurupye) Sunyamanyat",""],
  ["s7","Sankalana-Vyavakalanabhyam",""],
  ["s8","Puranapuranabhyam","L1"],
  ["s9","Calana-Kalanabhyam",""],
  ["s10","Yavadunam","L1 · L8 · L14 · L15"],
  ["s11","Vyastisamastih","L13"],
  ["s12","Sesanyankena Caramena",""],
  ["s13","Sopantyadvayamantyam",""],
  ["s14","Ekanyunena Purvena","L3 · L10"],
  ["s15","Gunitasamuccayah","L4 · L5"],
  ["s16","Gunakasamuccayah",""],
  ["u1","Anurupyena","L9 · L12"],
  ["u2","Sisyate Sesasamjnah",""],
  ["u3","Adyamadyenantyamantyena",""],
  ["u4","Kevalaih Saptakam Gunyat",""],
  ["u5","Vestanam",""],
  ["u6","Yavadunam Tavadunam","L8"],
  ["u7","Yavadunam Tavadunikrtya Varganca Yojayet","L14"],
  ["u8","Antyayordasake'pi","L10"],
  ["u9","Antyayoreva",""],
  ["u10","Samuccayagunitah","L4"],
  ["u11","Lopanasthapanabhyam",""],
  ["u12","Vilokanam","L5 · L7 · L14"],
  ["u13","Gunitasamuccayah Samuccayagunitah","L4 · L5"]
];
function renderSutras() {
  const q = (document.getElementById("sutraSearch").value || "").toLowerCase();
  document.getElementById("sutraList").innerHTML = SUTRAS.filter(s => (s[1] + " " + t(s[0])).toLowerCase().includes(q)).map(s =>
    '<div class="sutra-card"><span class="sn">' + s[0].toUpperCase() + '</span><h4>' + esc(s[1]) + '</h4><p>' + esc(t(s[0])) + '</p><div class="use ' + (s[2] ? "applied" : "ref") + '">' +
    (s[2] ? "⚡ " + esc(t("sutras.applied", { x: s[2] })) : "📖 " + esc(t("sutras.ref"))) + "</div></div>").join("") ||
    '<p style="color:var(--chalk-soft)">' + esc(t("sutras.none")) + "</p>";
}

/* ===== curriculum map (home) ===== */
const LEVELS = [
  { n: 0, lessons: [1,2,3], part: 1 },
  { n: 1, lessons: [4,5,6,7], part: 2 },
  { n: 2, lessons: [8,9,10,11,12,13], part: 3 },
  { n: 3, lessons: [14,15,16], part: 4 }
];
function nextLessonId() { for (const l of LESSONS) if (!S.done[l.id]) return l.id; return 16; }
function renderCurrMap() {
  const nid = nextLessonId();
  document.getElementById("currMap").innerHTML = LEVELS.map(Lv =>
    '<div class="lvl-col" style="--lc:' + ["var(--teal2)","var(--blue)","var(--pink)","var(--amber)"][Lv.n] + '">' +
    "<h3>" + esc(t("lvl" + Lv.n + "n")) + "</h3>" +
    '<div class="tag">' + esc(t("lvl" + Lv.n + "t")) + "</div>" +
    Lv.lessons.map(id => {
      const done = !!S.done[id];
      return '<button class="lchip' + (done ? " done" : "") + '" onclick="location.hash=\'#/learn/' + id + '\'">' +
        '<span class="st' + (id === nid && !done ? " gold" : "") + '">' + (done ? "✓" : id === nid ? "★" : id) + "</span>" +
        esc(lessonTitle(lessonById(id))) + "</button>";
    }).join("") + "</div>").join("");
}

/* ===== roadmap ===== */
function renderRoadmap() {
  const nid = nextLessonId();
  const parts = [1,2,3,4].map(p => {
    const rows = LESSONS.filter(l => LEVELS.find(x => x.n === l.lvl).part === p).map(l => {
      const done = !!S.done[l.id];
      return '<div class="rm-row' + (done ? " done" : "") + '" onclick="location.hash=\'#/learn/' + l.id + '\'">' +
        '<span class="rn">' + l.id + '</span><span class="rt">' + esc(lessonTitle(l)) + '</span>' +
        '<span class="rtag">' + esc(t("lvl" + l.lvl + "n")) + '</span>' +
        '<span class="rst' + (id_done_next(l, nid) ? " gold" : "") + '">' + (done ? "✓" : l.id === nid ? "★" : l.id) + "</span></div>";
    }).join("");
    return '<div class="rm-part"><span class="rm-part-head" style="background:' + ["#c9ecdd","#d3ecff","#ffd9e4","#ffe9ad"][p-1] + '">' + esc(t("rm.p" + p)) + "</span>" + rows + "</div>";
  }).join("");
  document.getElementById("rmBody").innerHTML = parts +
    '<div class="rm-legend"><span class="chip ok">✓ ' + esc(t("rm.done")) + '</span><span class="chip hot">★ ' + esc(t("rm.now")) + "</span></div>";
}
function id_done_next(l, nid) { return !S.done[l.id] && l.id === nid; }

/* ===== lesson list + lesson page ===== */
function renderLessonList() {
  const q = (document.getElementById("lessonSearch").value || "").toLowerCase();
  const lv = document.getElementById("levelFilter").value;
  document.getElementById("lessonList").innerHTML = LESSONS
    .filter(l => (lv === "all" || l.lvl === +lv) && (lessonTitle(l) + " " + lessonSum(l)).toLowerCase().includes(q))
    .map(l => '<button class="lchip' + (S.done[l.id] ? " done" : "") + '" onclick="location.hash=\'#/learn/' + l.id + '\'">' +
      '<span class="st">' + (S.done[l.id] ? "✓" : l.id) + "</span>" + esc(lessonTitle(l)) + "</button>").join("");
}
function buildLevelFilter() {
  const sel = document.getElementById("levelFilter");
  sel.innerHTML = '<option value="all">' + esc(t("learn.all")) + "</option>" +
    LEVELS.map(Lv => '<option value="' + Lv.n + '">' + esc(t("lvl" + Lv.n + "n")) + " · " + esc(t("lvl" + Lv.n + "t")) + "</option>").join("");
}
var LQ = null;
function renderLesson(id) {
  const l = lessonById(id);
  const nid = nextLessonId();
  const lv = LEVELS.find(x => x.n === l.lvl);
  const done = !!S.done[l.id];
  LQ = { id: l.id, qs: l.gen(), flags: new Array(5).fill(false), correct: 0 };
  const qs = LQ.qs.map((q, qi) =>
    '<div class="card" style="margin-bottom:12px" id="qz' + qi + '"><div style="font-size:12px;font-weight:800;color:var(--tx-soft);margin-bottom:6px">' +
    esc(t("learn.of", { i: qi + 1, n: 5 })) + '</div><div class="mono" style="font-size:19px;font-weight:800;margin-bottom:8px">' + q.q + "</div>" +
    q.opts.map((o, oi) => '<button class="quiz-opt" data-q="' + qi + '" data-o="' + oi + '"><span class="mono">' + "ABCDEF"[oi] + '.</span> <span class="word">' + esc(o) + "</span></button>").join("") +
    '<div class="qexp" style="display:none"></div></div>').join("");
  const isEn = CUR === "en";
  document.getElementById("lessonBody").innerHTML =
    '<div class="lesson-meta"><span class="pill ' + l.pill + '">' + esc(t("lvl" + l.lvl + "n")) + '</span>' +
    (l.viz ? '<span class="chip">' + l.icon + "</span>" : "") +
    (done ? '<span class="chip ok">✓ ' + esc(t("rm.done")) + "</span>" : (l.id === nid ? '<span class="chip hot">★ ' + esc(t("rm.now")) + "</span>" : "")) +
    (S.done[l.id] ? '<span class="chip hot mono">' + esc(t("learn.proven", { n: S.done[l.id], x: 10 })) + "</span>" : "") + "</div>" +
    "<h2 style=\"font-size:clamp(24px,3.2vw,36px);font-weight:900;margin-bottom:6px\">" + esc(lessonTitle(l)) + "</h2>" +
    '<p style="color:var(--chalk-soft);font-size:16px;margin-bottom:18px">' + esc(lessonSum(l)) + "</p>" +
    '<div class="paper"><div class="band"><div><h3 style="font-size:20px">' + esc(lessonTitle(l)) + "</h3><p>" + esc(lessonSum(l)) + "</p></div>" +
    '<div class="sticky hand">✏️ ' + esc(t("lvl" + l.lvl + "t")) + "</div></div>" +
    '<div class="pbody">' +
    (lessonSutra(l) ? '<div style="margin-bottom:14px"><span class="chip hot">📿 ' + esc(lessonSutra(l)) + "</span></div>" : "") +
    '<div class="sec-head" style="margin-top:0"><span>💡</span> ' + esc(t("learn.idea")) + "</div>" +
    '<p style="font-size:15px;color:var(--tx)">' + esc(lessonIdea(l)) + "</p>" +
    '<div class="sec-head"><span>🎨</span> ' + esc(t("learn.example")) + "</div>" +
    '<div class="viz-box" id="vizBox"></div>' +
    '<div class="exsteps">' + l.ex.map((s, i) => '<div class="stline' + (i === l.ex.length - 1 ? " res" : "") + ' mono">' + s + "</div>").join("") + "</div>" +
    '<div class="trap"><b>⚠ ' + esc(t("learn.trap")) + ':</b> ' + esc(lessonTrap(l)) + "</div>" +
    (isEn ? "" : '<div class="card b" style="margin-top:14px;font-size:13.5px">🌐 ' + esc(t("learn.eng")) + "</div>") +
    '<div class="sec-head"><span>🧠</span> ' + esc(t("learn.quiz")) + "</div>" + qs +
    '<div id="quizResult"></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
    (l.id > 1 ? '<button class="btn paper sm" onclick="location.hash=\'#/learn/' + (l.id - 1) + '\'">← ' + esc(t("learn.prev")) + "</button>" : "") +
    (l.id < 16 ? '<button class="btn sm" onclick="location.hash=\'#/learn/' + (l.id + 1) + '\'">' + esc(t("learn.next")) + " →</button>" : "") +
    "</div></div></div>";
  renderViz(document.getElementById("vizBox"), l.viz);
  document.querySelectorAll(".quiz-opt").forEach(b => b.onclick = () => answerQuiz(+b.dataset.q, +b.dataset.o, b));
}
function answerQuiz(qi, oi, btn) {
  if (!LQ || LQ.flags[qi]) return;   /* one attempt per question — all five required to finish */
  const q = LQ.qs[qi];
  const card = document.getElementById("qz" + qi);
  card.querySelectorAll(".quiz-opt").forEach((b, j) => {
    b.disabled = true;
    if (j === q.a) b.classList.add("right");
    else if (j === oi && j !== q.a) b.classList.add("wrong");
  });
  const exp = card.querySelector(".qexp");
  exp.style.display = "";
  exp.innerHTML = (oi === q.a ? "✅ <b>" + esc(t("learn.right")) + "</b> " : "❌ <b>" + esc(t("learn.wrong")) + "</b> ") + esc(q.exp);
  if (oi === q.a) LQ.correct++;
  LQ.flags[qi] = true;
  if (LQ.flags.every(Boolean)) {
    const pass = LQ.correct >= 4;
    const prevBest = S.done[LQ.id] || 0;
    if (pass) {
      const first = !S.done[LQ.id];
      S.done[LQ.id] = Math.max(prevBest, LQ.correct);
      save();
      if (first) { addXP(10); toast("🏅 " + t("learn.proven", { n: LQ.correct, x: 10 }), true); }
    }
    document.getElementById("quizResult").innerHTML =
      '<div class="card ' + (pass ? "g" : "y") + '" style="text-align:center"><div style="font-size:38px">' + (pass ? "🏅" : "🔁") + "</div>" +
      "<h3 style=\"font-size:22px;margin:4px 0\">" + LQ.correct + "/5</h3>" +
      '<div style="display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn sm paper" id="quizRetry">' + esc(t("learn.retry")) + ' ↺</button>' +
      (LQ.id < 16 ? '<button class="btn sm amber" onclick="location.hash=\'#/learn/' + (LQ.id + 1) + '\'">' + esc(t("learn.next")) + " →</button>" : "") +
      "</div></div>";
    document.getElementById("quizRetry").onclick = () => renderLesson(LQ.id);
    renderLessonList(); renderCurrMap();
  }
}

/* ===== arena ===== */
const ARENA = { on: false, i: 0, correct: 0, score: 0, streak: 0, time: 0, total: 0, timer: 0, qs: [], paused: false };
function arenaGen(diff) {
  const out = [];
  for (let i = 0; i < 12; i++) {
    let q;
    if (diff === "chill") {
      const kind = ri(0, 2);
      if (kind === 0) { const a = ri(11, 89), b = ri(11, 89); q = { q: a + " + " + b, a: a + b }; }
      else if (kind === 1) { const a = ri(2, 9), b = ri(2, 9); q = { q: a + " × " + b, a: a * b }; }
      else { const n = ri(11, 99); q = { q: "100 − " + n, a: 100 - n }; }
    } else if (diff === "exam") {
      const kind = ri(0, 3);
      if (kind === 0) { const a = ri(12, 98), b = ri(3, 9); q = { q: a + " × " + b, a: a * b }; }
      else if (kind === 1) { const n = ri(101, 999); q = { q: "1000 − " + n, a: 1000 - n }; }
      else if (kind === 2) { const a = ri(101, 999); q = { q: "11 × " + a, a: 11 * a }; }
      else { const n = ri(1, 9); q = { q: t("q.sq", { a: n * 10 + 5 }), a: (n * 10 + 5) ** 2 }; }
    } else {
      const kind = ri(0, 3);
      if (kind === 0) { const a = ri(12, 98), b = ri(12, 98); q = { q: a + " × " + b, a: a * b }; }
      else if (kind === 1) { const d1 = ri(1, 9), d2 = ri(1, 9); q = { q: (100 - d1) + " × " + (100 - d2), a: (100 - d1) * (100 - d2) }; }
      else if (kind === 2) { const r = ri(4, 19); q = { q: "√" + r * r, a: r }; }
      else { const n = ri(101, 999); q = { q: "1000 − " + n, a: 1000 - n }; }
    }
    out.push(q);
  }
  return out;
}
function arenaOnRoute() {
  document.getElementById("arenaBestVal").textContent = S.best;
  document.getElementById("arenaSetup").hidden = false;
  document.getElementById("arenaPlay").hidden = true;
  document.getElementById("arenaResult").hidden = true;
}
function startArena() {
  const diff = document.getElementById("arenaDiff").value;
  ARENA.on = true; ARENA.paused = false; ARENA.i = 0; ARENA.correct = 0; ARENA.score = 0; ARENA.streak = 0;
  ARENA.total = diff === "chill" ? 120 : diff === "exam" ? 90 : 60;
  ARENA.time = ARENA.total;
  ARENA.qs = arenaGen(diff);
  document.getElementById("arenaSetup").hidden = true;
  document.getElementById("arenaResult").hidden = true;
  document.getElementById("arenaPlay").hidden = false;
  document.getElementById("arenaDots").innerHTML = ARENA.qs.map(() => "<i></i>").join("");
  clearInterval(ARENA.timer);
  ARENA.timer = setInterval(() => {
    if (ARENA.paused || !ARENA.on) return;
    ARENA.time--;
    const tv = document.getElementById("arenaTimer");
    tv.textContent = Math.max(0, ARENA.time);
    tv.classList.toggle("low", ARENA.time <= 15);
    if (ARENA.time <= 0) endArena(true);
  }, 1000);
  arenaDraw();
  document.getElementById("arenaInput").focus();
}
function arenaDraw() {
  document.getElementById("arenaQ").textContent = ARENA.qs[ARENA.i].q;
  const inp = document.getElementById("arenaInput");
  inp.value = ""; inp.className = "";
  document.querySelectorAll("#arenaDots i").forEach((d, j) => d.classList.toggle("cur", j === ARENA.i));
  document.getElementById("arenaFb").textContent = "";
}
function arenaAnswer(skip) {
  if (!ARENA.on) return;
  const q = ARENA.qs[ARENA.i];
  const inp = document.getElementById("arenaInput");
  const ok = !skip && Number(inp.value) === q.a && inp.value.trim() !== "";
  const dot = document.querySelectorAll("#arenaDots i")[ARENA.i];
  if (dot) dot.classList.add(ok ? "ok" : "no");
  if (ok) {
    ARENA.correct++; ARENA.streak++; ARENA.score += 10 + Math.min(ARENA.streak, 5) * 2;
    inp.classList.add("good");
    document.getElementById("arenaFb").textContent = "✅ " + t("learn.right");
  } else {
    ARENA.streak = 0;
    inp.classList.add("bad");
    document.getElementById("arenaFb").textContent = "❌ " + q.q + " = " + q.a;
  }
  document.getElementById("arenaScore").textContent = ARENA.score;
  document.getElementById("arenaStreak").textContent = ARENA.streak;
  ARENA.i++;
  setTimeout(() => { if (!ARENA.on) return; if (ARENA.i >= 12) endArena(false); else arenaDraw(); }, ok ? 350 : 900);
}
function endArena(timeout) {
  if (!ARENA.on) return;
  ARENA.on = false; clearInterval(ARENA.timer);
  const used = ARENA.total - ARENA.time;
  const acc = Math.round(ARENA.correct / 12 * 100);
  const grade = ARENA.correct === 12 && used <= Math.floor(ARENA.total * 0.66) ? "🏆 " + t("arena.grade1") : ARENA.correct >= 9 ? "✅ " + t("arena.grade2") : "🔁 " + t("arena.grade3");
  const isBest = ARENA.score > S.best;
  if (isBest) S.best = ARENA.score;
  addXP(Math.floor(ARENA.score / 10)); save();
  document.getElementById("arenaPlay").hidden = true;
  document.getElementById("arenaResult").hidden = false;
  document.getElementById("arenaResult").innerHTML =
    '<div class="card ' + (ARENA.correct >= 9 ? "g" : "y") + '" style="text-align:center"><div style="font-size:44px">' + (timeout ? "⏰" : "🏁") + "</div>" +
    '<h3 style="font-size:26px;margin:6px 0">' + esc(t("arena.scoreline", { s: ARENA.score, c: ARENA.correct })) + "</h3>" +
    '<p style="font-size:14.5px">' + esc(t("arena.acc", { a: acc, u: used })) + " · " + grade + "</p>" +
    (isBest ? '<div class="hand-note" style="font-size:22px;margin-top:6px">🎉 ' + esc(t("arena.newbest")) + "</div>" : "") +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap">' +
    '<button class="btn amber" id="arenaAgain">🔁 ' + esc(t("arena.again")) + "</button>" +
    '<button class="btn paper" id="arenaSetupBtn">' + esc(t("arena.change")) + "</button></div></div>";
  document.getElementById("arenaBestVal").textContent = S.best;
  document.getElementById("arenaAgain").onclick = startArena;
  document.getElementById("arenaSetupBtn").onclick = arenaOnRoute;
}
function bindArena() {
  document.getElementById("arenaStart").onclick = startArena;
  document.getElementById("arenaSubmit").onclick = () => arenaAnswer(false);
  document.getElementById("arenaSkip").onclick = () => arenaAnswer(true);
  document.getElementById("arenaQuit").onclick = () => endArena(false);
  document.getElementById("arenaInput").addEventListener("keydown", e => { if (e.key === "Enter") arenaAnswer(false); });
  document.addEventListener("visibilitychange", () => {
    if (ARENA.on && document.hidden) ARENA.paused = true;
    else if (ARENA.on) ARENA.paused = false;
    if (EXAM.on && document.hidden) EXAM.pauses++;   /* every tab-hide during the exam costs integrity */
  });
}

/* ===== grand exam ===== */
const EXAM = { on: false, qs: [], picks: [], flags: [], i: 0, pauses: 0, timer: 0, time: 480 };
function examEligible() { return LESSONS.every(l => S.done[l.id]); }
function examBest() { return (S.exam && S.exam.score >= 75 && S.exam.integrity >= 50) ? S.exam : null; }
function examResultCard(res, compact) {
  return '<div class="card g" style="margin-top:16px;text-align:center"><h3 style="font-size:21px">🏅 ' +
    esc(t("exam.passed", { s: res.score, g: res.integrity })) + "</h3>" +
    '<p style="color:var(--tx-soft)">' + esc(t("exam.ondate", { d: res.date })) + "</p>" +
    (compact ? '<a class="btn sm amber" style="margin-top:10px;display:inline-block" href="certificate.html">🏅 ' + esc(t("exam.tocert")) + "</a>" : "") + "</div>";
}
function renderExam() {
  const body = document.getElementById("examBody");
  const best = examBest();
  if (EXAM.on) { renderExamPlay(); return; }
  if (!examEligible()) {
    const done = LESSONS.filter(l => S.done[l.id]).length;
    body.innerHTML = '<div class="card y" style="text-align:center;padding:26px"><div style="font-size:40px">🔒</div>' +
      '<h3 style="margin:6px 0">' + esc(t("exam.locked")) + "</h3>" +
      '<p style="color:var(--tx-soft)">' + esc(t("exam.lockedp", { n: done, m: 16 })) + "</p>" +
      '<div style="margin-top:14px"><a class="btn amber" href="#/learn/' + nextLessonId() + '">' + esc(t("exam.tolearn")) + "</a></div></div>" +
      (best ? examResultCard(best, true) : "");
    return;
  }
  body.innerHTML = '<div class="card g" style="text-align:center;padding:26px"><div style="font-size:40px">🎓</div>' +
    '<h3 style="margin:6px 0">' + esc(t("exam.ready")) + "</h3>" +
    '<p style="color:var(--tx-soft);max-width:520px;margin:0 auto">' + esc(t("exam.readyp")) + "</p>" +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
    '<button class="btn amber" id="examStart">' + esc(t("exam.start")) + "</button>" +
    '<a class="btn paper" href="certificate.html">🏅 ' + esc(t("exam.tocert")) + "</a></div></div>" +
    (best ? examResultCard(best, true) : "");
  document.getElementById("examStart").onclick = startExam;
}
function startExam() {
  EXAM.on = true;
  EXAM.qs = LESSONS.map(l => l.gen()[0]);
  EXAM.picks = new Array(16).fill(null);
  EXAM.flags = new Array(16).fill(false);
  EXAM.i = 0; EXAM.pauses = 0; EXAM.time = 480;
  clearInterval(EXAM.timer);
  EXAM.timer = setInterval(() => {
    if (!EXAM.on || document.hidden) return;
    EXAM.time--;
    const tv = document.getElementById("examTimer");
    if (tv) { tv.textContent = Math.max(0, EXAM.time); tv.classList.toggle("low", EXAM.time <= 60); }
    if (EXAM.time <= 0) endExam(false);
  }, 1000);
  renderExamPlay();
}
function examPick(oi) {
  if (!EXAM.on || EXAM.flags[EXAM.i]) return;
  EXAM.picks[EXAM.i] = oi;
  EXAM.flags[EXAM.i] = true;
  renderExamPlay();
}
function examGo(d) {
  if (!EXAM.on) return;
  const ni = EXAM.i + d;
  if (ni < 0 || ni >= 16) return;
  EXAM.i = ni;
  renderExamPlay();
}
function renderExamPlay() {
  const q = EXAM.qs[EXAM.i];
  const answered = EXAM.flags.filter(Boolean).length;
  document.getElementById("examBody").innerHTML =
    '<div class="arena-hud">' +
    '<span class="hud-box">⏱ <b id="examTimer">' + EXAM.time + "</b>s</span>" +
    '<span class="hud-box">' + esc(t("exam.qof", { i: EXAM.i + 1, m: 16 })) + "</span>" +
    '<span class="hud-box">✅ ' + answered + "/16</span>" +
    '<span class="hud-box">🙈 ' + esc(t("exam.pauses")) + ': <b>' + EXAM.pauses + "</b></span></div>" +
    '<div id="examQ" class="mono" style="font-size:24px;font-weight:800;margin:18px 0">' + q.q + "</div>" +
    '<div style="display:grid;gap:8px;max-width:420px">' +
    q.opts.map((o, oi) => '<button class="quiz-opt' + (EXAM.flags[EXAM.i] && EXAM.picks[EXAM.i] === oi ? " right" : "") + '" data-o="' + oi + '"' +
      (EXAM.flags[EXAM.i] ? " disabled" : "") + '><span class="mono">' + "ABCDEF"[oi] + '.</span> <span class="word">' + esc(o) + "</span></button>").join("") + "</div>" +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
    (EXAM.i > 0 ? '<button class="btn paper sm" id="examPrev">← ' + esc(t("exam.prev")) + "</button>" : "") +
    (EXAM.i < 15 ? '<button class="btn paper sm" id="examNext">' + esc(t("exam.next")) + " →</button>" : "") +
    (answered === 16 ? '<button class="btn amber" id="examFinish">' + esc(t("exam.finish")) + "</button>" : "") +
    '<button class="btn danger sm" id="examQuit">' + esc(t("exam.quit")) + "</button></div>" +
    '<div style="display:flex;gap:5px;justify-content:center;margin-top:14px">' +
    EXAM.flags.map((f, j) => '<i class="edot' + (f ? " done" : "") + (j === EXAM.i ? " cur" : "") + '"></i>').join("") + "</div>";
  document.querySelectorAll("#examBody .quiz-opt").forEach(b => b.onclick = () => examPick(+b.dataset.o));
  const pv = document.getElementById("examPrev"), nx = document.getElementById("examNext"),
        fn = document.getElementById("examFinish"), qt = document.getElementById("examQuit");
  if (pv) pv.onclick = () => examGo(-1);
  if (nx) nx.onclick = () => examGo(1);
  if (fn) fn.onclick = () => endExam(false);
  if (qt) qt.onclick = () => endExam(true);
}
function endExam(discard) {
  clearInterval(EXAM.timer);
  if (!EXAM.on) return;
  EXAM.on = false;
  if (discard) { toast("🚪 " + t("exam.discarded")); renderExam(); return; }
  const correct = EXAM.qs.reduce((n, q, i) => n + (EXAM.picks[i] === q.a ? 1 : 0), 0);
  const score = Math.round(correct / 16 * 100);
  const integrity = Math.max(0, 100 - EXAM.pauses * 15);
  const pass = score >= 75 && integrity >= 50;
  if (pass) S.exam = { score: score, integrity: integrity, date: new Date().toISOString().slice(0, 10) };
  addXP(pass ? 40 : 5); save();
  const body = document.getElementById("examBody");
  body.innerHTML = '<div class="card ' + (pass ? "g" : "y") + '" style="text-align:center;padding:26px"><div style="font-size:44px">' + (pass ? "🎉" : "🔁") + "</div>" +
    "<h3 style=\"font-size:24px;margin:8px 0\">" + esc(t("exam.scoreline", { c: correct, m: 16, s: score })) + "</h3>" +
    '<p style="color:var(--tx-soft)">' + esc(t("exam.integrityline", { g: integrity })) + "</p>" +
    (pass ? '<p style="color:var(--tx-soft)">' + esc(t("exam.ondate", { d: S.exam.date })) + "</p>" :
      (score < 75 ? '<p style="color:var(--tx-soft)">' + esc(t("exam.failScore", { s: score })) + "</p>" : "") +
      (integrity < 50 ? '<p style="color:var(--tx-soft)">' + esc(t("exam.failInt", { g: integrity })) + "</p>" : "")) +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
    (pass ? '<a class="btn amber" href="certificate.html">🏅 ' + esc(t("exam.tocert")) + "</a>" : "") +
    '<button class="btn paper" id="examRetry">' + esc(t("exam.retry")) + "</button></div></div>" +
    '<div class="card" style="margin-top:14px"><div class="exsteps">' +
    EXAM.qs.map((q, i) => '<div class="stline mono">' + (i + 1) + ". " + (EXAM.picks[i] === q.a ? "✅" : "❌") + " " + q.q + " → <b>" + q.a + "</b></div>").join("") + "</div></div>";
  document.getElementById("examRetry").onclick = startExam;
  if (pass) toast("🎉 " + t("exam.passed", { s: score, g: integrity }), true);
}

/* ===== languages page ===== */
function renderLangs() {
  document.getElementById("langGrid").innerHTML = LANGS.map(l =>
    '<div class="lang-card' + (l.c === CUR ? " on" : "") + '" onclick="applyLang(\'' + l.c + '\');toast(\'🌐 ' + esc(l.n) + '\')">' +
    '<div><div class="ln">' + l.n + '</div><div class="lc mono">' + l.c.toUpperCase() + "</div></div>" +
    '<div class="badges">' + (l.c === CUR ? '<span class="cur-b">' + esc(t("langs.current")) + "</span>" : "") +
    (l.rtl ? '<span class="rtl-b">' + esc(t("langs.rtl")) + "</span>" : "") + "</div></div>").join("");
}

/* ===== hero live demo (criss-cross cycle) ===== */
let heroTimer = 0, heroStep = 0;
const HERO_EX = [[43, 56], [98, 97], [35, 52]];
function heroDraw() {
  const [a, b] = HERO_EX[heroStep % HERO_EX.length];
  heroStep++;
  const at = Math.floor(a / 10), au = a % 10, bt = Math.floor(b / 10), bu = b % 10;
  const units = au * bu, cross = at * bu + au * bt, left = at * bt;
  const rows = [
    '<div class="stline" data-s="0"><b class="mono">' + a + " × " + b + "</b> · " + esc(t("viz.right")) + ": " + au + " × " + bu + " = " + units + "</div>",
    '<div class="stline" data-s="1">' + esc(t("viz.cross")) + ": " + at + "×" + bu + " + " + au + "×" + bt + " = " + cross + "</div>",
    '<div class="stline" data-s="2">' + esc(t("viz.left")) + ": " + at + " × " + bt + " = " + left + "</div>",
    '<div class="stline res mono"><b>' + a + " × " + b + " = " + a * b + " ✓</b></div>"
  ];
  const el = document.getElementById("heroBoard");
  if (!el) return;
  el.innerHTML = '<div class="exsteps">' + rows.join("") + "</div>";
  let s = 0;
  const tick = () => {
    if (!el.isConnected) { clearInterval(heroTimer); return; }
    el.querySelectorAll(".stline").forEach((n, j) => n.classList.toggle("cur", j === s));
    s = (s + 1) % 3;
  };
  tick();
  clearInterval(heroTimer);
  heroTimer = setInterval(tick, 1100);
}
function startHeroDemo() { if (!heroTimer) heroDraw(); }
function stopHeroDemo() { clearInterval(heroTimer); heroTimer = 0; }

/* ===== init ===== */
function bindShell() {
  document.getElementById("menuBtn").onclick = () => document.getElementById("navLinks").classList.toggle("open");
  document.getElementById("lessonSearch").addEventListener("input", renderLessonList);
  document.getElementById("levelFilter").addEventListener("change", renderLessonList);
  document.getElementById("sutraSearch").addEventListener("input", renderSutras);
  addEventListener("hashchange", () => route());
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.getElementById("scrollbar").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
      ticking = false;
    });
  }, { passive: true });
}
bindShell(); buildLevelFilter(); bindArena(); initLogic(); initGym();
/* optional offline cache — same-origin only; silently skipped on http/localhost */
if ("serviceWorker" in navigator && /^https:/.test(location.protocol)) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
fillLangSel();
CUR = detectLang();
applyLang(CUR);
