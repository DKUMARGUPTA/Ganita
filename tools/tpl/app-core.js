/* ===== eGanita multilingual core ===== */
"use strict";

/* 30 languages: code, native name, right-to-left flag */
const LANGS = [
  {c:"en", n:"English",      rtl:0},
  {c:"hi", n:"हिन्दी",         rtl:0},
  {c:"bn", n:"বাংলা",          rtl:0},
  {c:"ta", n:"தமிழ்",          rtl:0},
  {c:"te", n:"తెలుగు",         rtl:0},
  {c:"mr", n:"मराठी",          rtl:0},
  {c:"gu", n:"ગુજરાતી",        rtl:0},
  {c:"kn", n:"ಕನ್ನಡ",         rtl:0},
  {c:"ml", n:"മലയാളം",        rtl:0},
  {c:"pa", n:"ਪੰਜਾਬੀ",         rtl:0},
  {c:"ur", n:"اردو",         rtl:1},
  {c:"ar", n:"العربية",      rtl:1},
  {c:"fa", n:"فارسی",        rtl:1},
  {c:"he", n:"עברית",        rtl:1},
  {c:"zh", n:"中文",          rtl:0},
  {c:"ja", n:"日本語",        rtl:0},
  {c:"ko", n:"한국어",        rtl:0},
  {c:"vi", n:"Tiếng Việt",   rtl:0},
  {c:"th", n:"ไทย",           rtl:0},
  {c:"id", n:"Bahasa Indonesia", rtl:0},
  {c:"fil", n:"Filipino",    rtl:0},
  {c:"tr", n:"Türkçe",       rtl:0},
  {c:"ru", n:"Русский",      rtl:0},
  {c:"uk", n:"Українська",   rtl:0},
  {c:"es", n:"Español",      rtl:0},
  {c:"pt", n:"Português",    rtl:0},
  {c:"fr", n:"Français",     rtl:0},
  {c:"de", n:"Deutsch",      rtl:0},
  {c:"it", n:"Italiano",     rtl:0},
  {c:"sw", n:"Kiswahili",    rtl:0}
];
window.I18N = window.I18N || {};

let CUR = "en";
function detectLang() {
  const saved = localStorage.getItem("eganita_lang");
  if (saved && LANGS.some(l => l.c === saved)) return saved;
  const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
  for (const tag of nav) {
    const b = (tag || "").toLowerCase().split("-")[0];
    if (b === "fil" || b === "tl") return "fil";
    if (LANGS.some(l => l.c === b)) return b;
  }
  return "en";
}
function t(k, vars) {
  let v = (window.I18N[CUR] && window.I18N[CUR][k]);
  if (v === undefined || v === null || v === "") v = window.I18N.en[k];
  if (v === undefined || v === null) v = k;
  if (vars) for (const p in vars) v = v.split("{" + p + "}").join(String(vars[p]));
  return v;
}
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

function applyLang(code) {
  CUR = code;
  try { localStorage.setItem("eganita_lang", code); } catch (e) {}
  const L = LANGS.find(l => l.c === code) || LANGS[0];
  document.documentElement.lang = code;
  document.documentElement.dir = L.rtl ? "rtl" : "ltr";
  const sel = document.getElementById("langSel");
  if (sel && sel.value !== code) sel.value = code;
  applyI18n();
  route(true);
}
function fillLangSel() {
  const sel = document.getElementById("langSel");
  sel.innerHTML = LANGS.map(l =>
    '<option value="' + l.c + '"' + (l.c === CUR ? " selected" : "") + '>' + l.n + '</option>').join("");
  sel.onchange = () => applyLang(sel.value);
}
function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
  updateHUD();
  const ab = document.getElementById("arenaBestVal");
  if (ab) ab.textContent = S.best;
}

/* ===== state ===== */
function freshState() { return { xp: 0, done: {}, best: 0 }; }
let S = freshState();
try {
  const raw = localStorage.getItem("eganita_state");
  if (raw) {
    const p = JSON.parse(raw);
    S = Object.assign(freshState(), p);
    /* sanitize: storage is user-writable — clamp to sane shapes so tampering can't break rendering */
    S.xp = Math.max(0, Math.floor(+S.xp || 0));
    S.best = Math.max(0, Math.floor(+S.best || 0));
    if (typeof S.done !== "object" || !S.done) S.done = {};
    for (const k of Object.keys(S.done)) if (!/^\d+$/.test(k) || !(S.done[k] >= 0)) delete S.done[k];
    S.lbest = Math.max(0, Math.floor(+S.lbest || 0));
    if (typeof S.gym !== "object" || !S.gym) S.gym = {};
    for (const k of Object.keys(S.gym)) if (!/^\d+$/.test(k) || !(S.gym[k] >= 0 && S.gym[k] <= 10)) delete S.gym[k];
    if (S.exam && (typeof S.exam !== "object" || !(S.exam.score >= 0 && S.exam.score <= 100) ||
        !(S.exam.integrity >= 0 && S.exam.integrity <= 100) || !/^\d{4}-\d{2}-\d{2}$/.test(S.exam.date || ""))) delete S.exam;
  }
} catch (e) {}
function save() { try { localStorage.setItem("eganita_state", JSON.stringify(S)); } catch (e) {} }
function addXP(n) { S.xp += n; save(); updateHUD(); }
function updateHUD() {
  const c = document.getElementById("xpChip");
  if (c) c.textContent = "⚡ " + S.xp + " " + t("xp") + (S.xp > 0 ? " · 🔥" : "");
}
function toast(msg, gold) {
  const box = document.getElementById("toasts");
  const d = document.createElement("div");
  d.className = "toast" + (gold ? " gold" : "");
  d.textContent = msg;
  box.appendChild(d);
  setTimeout(() => { d.style.opacity = "0"; d.style.transition = "opacity .4s"; setTimeout(() => d.remove(), 450); }, 4200);
}

/* ===== router ===== */
const VIEWS = ["home", "roadmap", "learn", "exam", "arena", "logic", "gym", "sutras", "langs"];
function route(noPush) {
  const h = (location.hash || "#/").replace(/^#\/?/, "");
  const parts = h.split("/");
  let v = parts[0] || "home";
  if (!VIEWS.includes(v)) v = "home";
  VIEWS.forEach(x => document.getElementById("view-" + x).classList.toggle("on", x === v));
  document.querySelectorAll("#navLinks a").forEach(a => a.classList.toggle("on", a.dataset.r === v));
  document.getElementById("navLinks").classList.remove("open");
  if (v === "home") { renderCurrMap(); startHeroDemo(); }
  if (v === "roadmap") renderRoadmap();
  if (v === "learn") { buildLevelFilter(); renderLessonList(); renderLesson(parts[1] ? +parts[1] : 1); }
  if (v === "exam") renderExam();
  if (v === "arena") arenaOnRoute();
  if (v === "logic") renderLogic();
  if (v === "gym") renderGym();
  if (v === "sutras") renderSutras();
  if (v === "langs") renderLangs();
  if (v !== "home") stopHeroDemo();
  if (v !== "arena" && ARENA.on) endArena();
  if (v !== "exam" && EXAM.on) endExam(true);
  window.scrollTo({ top: 0, behavior: "auto" });
  requestAnimationFrame(observeReveals);
}
function observeReveals() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".rv:not(.in)").forEach(el => io.observe(el));
}

/* shared quiz helpers */
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = ri(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; }
function mkQ(q, correct, wrongs, exp) {
  const opts = shuffle([String(correct)].concat(wrongs.map(String)));
  return { q: q, opts: opts, a: opts.indexOf(String(correct)), exp: exp };
}
function ds(n) { n = Math.abs(n); let s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); } return s > 9 ? ds(s) : s; }
function digits(n) { return String(n).split("").map(Number); }
function uniqueNums(base, cands) { const out = []; for (const c of cands) { if (String(c) !== String(base) && !out.includes(String(c))) out.push(String(c)); } return out.slice(0, 3); }
