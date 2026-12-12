/* ===== per-lesson visual demos ===== */
function renderViz(el, type) {
  const box = (title, body, cls) => '<div class="sec-head" style="margin-top:0"><span>' + title + "</span></div>" + body;
  let h = "";
  switch (type) {
    case "ten": {
      const pts = [];
      for (let i = 0; i < 10; i++) { const ang = (Math.PI * 2 * i) / 10 - Math.PI / 2; pts.push([150 + 86 * Math.cos(ang), 118 + 86 * Math.sin(ang)]); }
      const pairs = [[1, 9], [2, 8], [3, 7], [4, 6]];
      let lines = pairs.map(p => '<line x1="' + pts[p[0]][0] + '" y1="' + pts[p[0]][1] + '" x2="' + pts[p[1]][0] + '" y2="' + pts[p[1]][1] + '" stroke="#ff8a3d" stroke-width="2.5" opacity=".8"/>').join("");
      let dots = pts.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + (i === 5 ? "#ffe9ad" : "#fff") + '" stroke="#1d3226" stroke-width="2"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-weight="800" font-size="15" font-family="monospace" fill="#182a20">' + i + "</text>").join("");
      h = '<svg viewBox="0 0 300 240" style="max-width:340px">' + lines + dots +
        '<circle cx="150" cy="118" r="26" fill="#c9ecdd" stroke="#1d3226" stroke-width="2"/><text x="150" y="125" text-anchor="middle" font-weight="900" font-size="20" font-family="monospace" fill="#0b4a3a">10</text></svg>' +
        '<p style="font-size:13px;color:var(--tx-soft)">1+9 · 2+8 · 3+7 · 4+6 · 5+5 → <b>10</b></p>';
      break; }
    case "dots": {
      h = '<div class="exsteps">' +
        '<div class="stline">347 + 200 = <b>547</b></div>' +
        '<div class="stline cur">547 + 50 = <b>597</b> · 5•7</div>' +
        '<div class="stline cur">597 + 6 = <b>603</b> · 6•3</div>' +
        '<div class="stline res">347 + 256 = 603 ✓</div></div>' +
        '<p style="font-size:13px;color:var(--tx-soft);margin-top:8px">• = ' + esc(t("viz.carry")) + '</p>';
      break; }
    case "nikhilam": {
      const col = (a, b, r, hot) => '<div class="card' + (hot ? " y" : "") + '" style="text-align:center;min-width:110px"><div class="mono" style="font-size:20px;font-weight:800">' + a + " − " + b + '</div><div class="mono" style="font-size:26px;font-weight:900;color:#0b6b45">= ' + r + "</div></div>";
      h = '<div class="vs" style="grid-template-columns:1fr 1fr 1fr">' + col(9, 4, 5) + col(9, 7, 2) + col(10, 6, 4, 1) + "</div>" +
        '<div style="margin-top:10px"><span class="chip ok">' + esc(t("viz.all9")) + '</span><span class="chip hot">' + esc(t("viz.last10")) + '</span> <span class="chip">1000 − 476 = <b>524</b></span></div>';
      break; }
    case "dsum": {
      const chip = (s, big) => '<span class="chip' + (big ? " ok" : "") + '" style="font-size:' + (big ? "17" : "14") + 'px">' + s + "</span>";
      h = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
        chip("4729 → 4+7+2+9") + "→" + chip("22") + "→" + chip("2+2") + "→" + chip("4", 1) + "</div>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">' +
        chip("4729 + 581 = 5310") + "→" + chip("5+3+1+0") + "→" + chip("9", 1) +
        '<span class="chip ok">4 + 5 = 9 ✓</span></div>';
      break; }
    case "check11": {
      h = '<div class="exsteps">' +
        '<div class="stline mono">103884 → (4) − (8) + (8) − (3) + (0) − (1) = <b>0</b> → 11 ✓</div>' +
        '<div class="stline mono">2361 → 1 − 6 + 3 − 2 = <b>−4</b> · 44 → 4 · −16 + 22 = <b>6</b></div>' +
        '<div class="stline res mono">103884 = 11 × 9444 ✓ · swapped 103948 → 9 ✗ caught</div></div>';
      break; }
    case "vinc": {
      h = '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
        '<div class="card y mono" style="font-size:28px;font-weight:900"><span class="bar-n">5</span>2 = 50 − 2 = <b style="color:#0b6b45">48</b></div>' +
        '<div class="card mono" style="font-size:18px"><span class="bar-n">5</span>2 × 7 = 50×7 − 2×7 = 350 − 14 = <b style="color:#0b6b45">336</b></div></div>';
      break; }
    case "divis": {
      h = '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<div class="card g mono">3417 → 3+4+1+7 = 15 → <b>÷3 ✓</b></div>' +
        '<div class="card p mono">3417 → 7−1+4−3 = 7 → <b>÷11 ✗</b></div>' +
        '<div class="card b mono">1001 = 7 × 11 × 13 → split the divisor</div>' +
        '<div class="card o mono">3417 ÷ 7 = 488 r 1 → <b>÷1001 ✗</b></div></div>';
      break; }
    case "board": {
      const row = (l, a, b, cls) => '<tr><td style="padding:4px 10px;font-weight:700">' + l + '</td><td class="mono" style="padding:4px 10px;font-weight:800">' + a + '</td><td class="mono" style="padding:4px 10px;font-weight:800">' + b + "</td></tr>";
      h = '<table style="border-collapse:collapse">' +
        '<tr style="color:#4c6355"><td></td><td style="padding:4px 10px" class="mono">98</td><td style="padding:4px 10px" class="mono">97</td></tr>' +
        row(esc(t("viz.dev")), "−2", "−3") +
        row("", '<b style="color:#0b6b45">95</b> = 98 − 3', '<b style="color:#0b6b45">97 − 2</b>') +
        "</table>" +
        '<div style="margin-top:10px"><span class="chip">' + esc(t("viz.left")) + ' <b>95</b></span><span class="chip">' + esc(t("viz.right")) + ' <b>(−2)×(−3) = 06</b></span><span class="chip ok">98 × 97 = <b>9506</b></span></div>';
      break; }
    case "sub": {
      h = '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<div class="card y mono">base 200 = 2 × 100 · deviations −4, −2</div>' +
        '<div class="card mono">' + esc(t("viz.left")) + ' (196 − 2) × 2 = <b>388</b></div>' +
        '<div class="card mono">' + esc(t("viz.right")) + ' (−4)×(−2) = <b>08</b></div>' +
        '<div class="card g mono">196 × 198 = <b>38808</b> ✓</div></div>';
      break; }
    case "magic": {
      h = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
        '<span class="chip" style="font-size:16px">3</span>→<span class="chip hot" style="font-size:16px">3+5=8</span>→<span class="chip hot" style="font-size:16px">5+2=7</span>→<span class="chip" style="font-size:16px">2</span>' +
        '<span class="chip ok">352 × 11 = 3872</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">' +
        '<span class="chip" style="font-size:16px">46 × 99</span>→<span class="chip hot">(46−1)=45</span>→<span class="chip hot">(100−46)=54</span><span class="chip ok">= 4554</span></div>';
      break; }
    case "cross": {
      h = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:stretch">' +
        '<div class="card" style="text-align:center"><h4 class="mono">43 × 56</h4><div class="mono" style="font-size:20px;font-weight:900">' + esc(t("viz.right")) + '<br>3 × 6 = 18</div><div class="chip">write 8 · ' + esc(t("viz.carry")) + ' 1</div></div>' +
        '<div class="arrow">→</div>' +
        '<div class="card y" style="text-align:center"><h4 class="mono">' + esc(t("viz.cross")) + '</h4><div class="mono" style="font-size:20px;font-weight:900">4×6 + 3×5<br>= 39 + 1 = 40</div><div class="chip">write 0 · ' + esc(t("viz.carry")) + ' 4</div></div>' +
        '<div class="arrow">→</div>' +
        '<div class="card" style="text-align:center"><h4 class="mono">' + esc(t("viz.left")) + '</h4><div class="mono" style="font-size:20px;font-weight:900">4 × 5 = 20<br>+ 4 = 24</div></div>' +
        '<div class="arrow">=</div><div class="card g" style="text-align:center;align-self:center"><div class="mono" style="font-size:26px;font-weight:900">2408</div></div></div>';
      break; }
    case "percent": {
      const vec = [["1/2", "50%"], ["1/4", "25%"], ["1/8", "12.5%"], ["1/6", "16⅔%"], ["1/3", "33⅓%"], ["3/8", "37½%"]];
      h = '<div style="display:flex;gap:8px;flex-wrap:wrap">' + vec.map(v => '<span class="chip" style="font-size:15px">' + v[0] + " = " + v[1] + "</span>").join("") + "</div>" +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' +
        '<div class="card b mono">12% of 250 → 10% + 2% = 25 + 5 = <b>30</b></div>' +
        '<div class="card o mono">+20% → ×1.2 · −20% → ×0.8 · 1.2 × 0.8 = <b>0.96</b> (−4%)</div></div>';
      break; }
    case "allig": {
      h = '<svg viewBox="0 0 340 180" style="max-width:380px">' +
        '<line x1="60" y1="30" x2="170" y2="95" stroke="#1d3226" stroke-width="2.5"/><line x1="280" y1="30" x2="170" y2="95" stroke="#1d3226" stroke-width="2.5"/>' +
        '<line x1="60" y1="150" x2="170" y2="95" stroke="#ff8a3d" stroke-width="2.5" stroke-dasharray="5 4"/><line x1="280" y1="150" x2="170" y2="95" stroke="#ff8a3d" stroke-width="2.5" stroke-dasharray="5 4"/>' +
        '<circle cx="60" cy="30" r="26" fill="#c9ecdd" stroke="#1d3226" stroke-width="2"/><text x="60" y="36" text-anchor="middle" font-weight="900" font-size="16" font-family="monospace" fill="#0b4a3a">30</text>' +
        '<circle cx="280" cy="30" r="26" fill="#ffd9e4" stroke="#1d3226" stroke-width="2"/><text x="280" y="36" text-anchor="middle" font-weight="900" font-size="16" font-family="monospace" fill="#8f1f44">45</text>' +
        '<circle cx="170" cy="95" r="26" fill="#fff8dd" stroke="#1d3226" stroke-width="2"/><text x="170" y="101" text-anchor="middle" font-weight="900" font-size="16" font-family="monospace" fill="#6b4a00">40</text>' +
        '<text x="70" y="150" font-weight="800" font-size="14" font-family="monospace" fill="#0b6b45">45−40 = 5</text>' +
        '<text x="215" y="150" font-weight="800" font-size="14" font-family="monospace" fill="#0b6b45">40−30 = 10</text></svg>' +
        '<p class="chip ok" style="font-size:15px">cheap : dear = 5 : 10 = <b>1 : 2</b></p>';
      break; }
    case "sq": {
      h = '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<div class="card b mono" style="font-size:18px">35² → 3 × 4 | 25 → <b>1225</b></div>' +
        '<div class="card y mono" style="font-size:18px">47² → (25−3) | 09 → <b>2209</b></div>' +
        '<div class="card g mono" style="font-size:18px">√34596 → 3 | 45 | 96 → 186² ✓</div></div>';
      break; }
    case "cube": {
      h = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
        '<span class="chip" style="font-size:16px">1</span><span class="chip hot" style="font-size:16px">3</span><span class="chip hot" style="font-size:16px">3</span><span class="chip" style="font-size:16px">1</span>' +
        '<span class="chip ok">11³ = 1331</span>' +
        '<span class="chip">∛13824 → 13 | 824 → ends 4 → 24³ = 13824</span></div>';
      break; }
    case "div": {
      h = '<div class="exsteps">' +
        '<div class="stline mono">1234 ÷ 98 · 98 = 100 − 2 → carry +2</div>' +
        '<div class="stline cur mono">quotient <b>12</b> · remainder <b>58</b></div>' +
        '<div class="stline res mono">check: 98 × 12 + 58 = 1234 ✓</div></div>';
      break; }
    default: h = "";
  }
  el.innerHTML = h;
}
