/* ===== 16 lessons: metadata, worked examples, quiz generators ===== */
/* worked examples are language-neutral (numbers + math symbols)        */

const LESSONS = [
  { id:1, lvl:0, icon:"🔟", pill:"teal", viz:"ten",
    ex:["68 + 7  →  8 wants 2 to reach 10","68 + 2 = 70","70 + 5 = 75 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ let a=ri(23,97), b=ri(3,9);
      const d=a%10, first=a+(10-d), rest=b-(10-d);
      out.push(mkQ(a+" + "+b, a+b, [a+b+10, a+b-1, a+b+1].filter(x=>x!==a+b),
        "Complete the ten first: "+a+" + "+(10-d)+" = "+first+", then add the remaining "+rest+".")); }
      return out; } },
  { id:2, lvl:0, icon:"⬅️", pill:"amber", viz:"dots",
    ex:["347 + 256, read from the left","347 + 200 = 547","547 + 50 = 597","597 + 6 = 603 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const a=ri(111,989), b=ri(111,989);
      const h=Math.floor(b/100)*100;
      out.push(mkQ(a+" + "+b, a+b, [a+b+100, a+b-10, a+b+1],
        a+" + "+h+" = "+(a+h)+", then + "+(b-h)+" = "+(a+b)+".")); } return out; } },
  { id:3, lvl:0, icon:"🌩️", pill:"blue", viz:"nikhilam",
    ex:["1000 − 476","9 − 4 = 5","9 − 7 = 2","10 − 6 = 4","1000 − 476 = 524 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const d1=ri(1,9),d2=ri(1,9),d3=ri(1,9); const n=d1*100+d2*10+d3;
      const c=1000-n, trap=(9-d1)*100+(9-d2)*10+(9-d3);
      out.push(mkQ("1000 − "+n, c, [trap, c+1, c-10],
        "All from 9, last from 10: "+(9-d1)+" · "+(9-d2)+" · "+(10-d3)+" → "+c+". The value "+trap+" is the classic trap (9 used for the last digit too).")); }
      return out; } },
  { id:4, lvl:1, icon:"🧾", pill:"violet", viz:"dsum",
    ex:["4729 → 4+7+2+9 = 22 → 2+2 = 4","581 → 5+8+1 = 14 → 1+4 = 5","4729 + 581 = 5310 → 5+3+1+0 = 9","check: 4 + 5 = 9 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const a=ri(1000,9999), c=ds(a), rs=digits(a).reduce((x,y)=>x+y,0);
      out.push(mkQ(t("q.dsum",{a:a}), c, uniqueNums(c,[c+1, c-1<1?c+2:c-1, (c+3)>9?c-3:c+3]),
        a+": "+digits(a).join(" + ")+" = "+rs+" → "+c+".")); } return out; } },
  { id:5, lvl:1, icon:"🕵️", pill:"orange", viz:"check11",
    ex:["2361 × 44 = 103884","alt sum (right → left): 4−8+8−3+0−1 = 0","0 is divisible by 11 ✓","swapped: 103948 → 8−4+9−3+0−1 = 9 ✗ caught!"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ let a=ri(1000,9999);
      if(Math.random()<0.5) a=11*ri(91,909); else while(a%11===0) a=ri(1000,9999);
      const ds2=digits(a).reverse().map((d,j)=>(j%2===0?d:-d));
      const als=ds2.reduce((x,y)=>x+y,0);
      const ok=((als%11)+11)%11===0;
      out.push({ q:t("q.q11",{a:a}), opts:[t("q.yes"),t("q.no")], a:ok?0:1,
        exp:"Alternating sum from the right: "+ds2.join(" ")+" = "+als+" → "+(ok?"divisible by 11 ✓":"not divisible by 11 ✗")+"."}); }
      return out; } },
  { id:6, lvl:1, icon:"📊", pill:"pink", viz:"vinc",
    ex:["48 → 5̄2  (50 − 2)","48 × 7 → 50×7 − 2×7","= 350 − 14 = 336 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const tb=ri(4,9), u=ri(1,9);
      const v=tb*10-u, trap=tb*10+u;
      out.push(mkQ('<span class="bar-n">'+tb+"</span>"+u+" = ?", v, [trap, v+1, v-1],
        "The bar digit means subtract: "+(tb*10)+" − "+u+" = "+v+".")); } return out; } },
  { id:7, lvl:1, icon:"🧩", pill:"teal", viz:"divis",
    ex:["3417 → digit sum 15 → divisible by 3","3417 → alt sum 7−1+4−3 = 7 → not by 11","1001 = 7 × 11 × 13","3417 ÷ 7 = 488 r 1 → not divisible by 1001"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ let a=ri(1000,9999);
      if(Math.random()<0.5) a=3*ri(334,3333); else while(a%3===0) a=ri(1000,9999);
      const rs=digits(a).reduce((x,y)=>x+y,0), ok=a%3===0;
      out.push({ q:t("q.q3",{a:a}), opts:[t("q.yes"),t("q.no")], a:ok?0:1,
        exp:"Digit sum: "+digits(a).join(" + ")+" = "+rs+" → "+(ok?"divisible by 3 ✓":"not divisible by 3 ✗")+"."}); }
      return out; } },
  { id:8, lvl:2, icon:"🏗️", pill:"teal", viz:"board",
    ex:["98 × 97 → deviations −2, −3","left: 98 − 3 = 95 (or 97 − 2)","right: (−2) × (−3) = 06","98 × 97 = 9506 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const d1=ri(1,9), d2=ri(1,9); const a=100-d1, b=100-d2;
      const c=a*b, unp=Number(String(a-d2)+String(d1*d2));
      out.push(mkQ(a+" × "+b, c, uniqueNums(c, [unp, c+100, c-100, c+200, c-200]),
        "left "+(a-d2)+" + right "+String(d1*d2).padStart(2,"0")+" → "+c+"."+(unp!==c?" Unpadded "+unp+" is the classic trap.":""))); }
      return out; } },
  { id:9, lvl:2, icon:"📏", pill:"amber", viz:"sub",
    ex:["196 × 198 → working base 200 = 2 × 100","deviations: −4, −2","left: (196 − 2) × 2 = 388","right: (−4) × (−2) = 08","196 × 198 = 38808 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const d1=ri(2,9), d2=ri(2,9); const a=200-d1, b=200-d2;
      const c=a*b, unp=Number(String((a-d2)*2)+String(d1*d2).padStart(2,"0"));
      out.push(mkQ(a+" × "+b, c, uniqueNums(c, [c+200, c-1000, unp, c+100, c-200]),
        "left ("+a+" − "+d2+") × 2 = "+((a-d2)*2)+", right "+String(d1*d2).padStart(2,"0")+" → "+c+".")); }
      return out; } },
  { id:10, lvl:2, icon:"✨", pill:"pink", viz:"magic",
    ex:["352 × 11 → 3 | 3+5 | 5+2 | 2","= 3 8 7 2 ✓","46 × 99 → (46−1) | (100−46)","= 45 | 54 = 4554 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){
      if(Math.random()<0.5){ const a=ri(101,999), d=digits(a);
        out.push(mkQ("11 × "+a, a*11, [a*10, a*11+11, a*11-11],
          "outer digits "+d[0]+" … "+d[2]+", gaps "+(d[0]+d[1])+" and "+(d[1]+d[2])+" (carry if 10+) → "+(a*11)+"."));
      } else { const a=ri(11,90);
        out.push(mkQ(a+" × 99", a*99, [a*100, a*99+100, a*99-100],
          "("+a+" − 1) | "+String(100-a).padStart(2,"0")+" → "+(a*99)+". The trap "+(a*100)+" forgets to subtract the number itself.")); } }
      return out; } },
  { id:11, lvl:2, icon:"✖️", pill:"blue", viz:"cross",
    ex:["43 × 56","units: 3 × 6 = 18 → write 8, carry 1","cross: 4×6 + 3×5 = 39, +1 = 40 → write 0, carry 4","left: 4 × 5 = 20, +4 = 24","43 × 56 = 2408 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const a=ri(12,98), b=ri(12,98);
      const at=Math.floor(a/10), au=a%10, bt=Math.floor(b/10), bu=b%10;
      out.push(mkQ(a+" × "+b, a*b, [a*b+10, a*b-100, a*b+100],
        "units "+au+"×"+bu+"="+(au*bu)+" · cross "+at+"×"+bu+" + "+au+"×"+bt+"="+(at*bu+au*bt)+" · left "+at+"×"+bt+"="+(at*bt)+" → "+(a*b)+".")); }
      return out; } },
  { id:12, lvl:2, icon:"💯", pill:"orange", viz:"percent",
    ex:["12% of 250","10% = 25 · 1% = 2.5 → 2% = 5","25 + 5 = 30 ✓","back-to-back: +20% then −20% → 1.2 × 0.8 = 0.96 = −4%"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const a=[10,15,20,25,50,75][ri(0,5)];
      let b=ri(2,20)*10; while((a*b)%100!==0) b=ri(2,20)*10;
      const c=a*b/100;
      out.push(mkQ(t("q.percent",{a:a,b:b}), c, uniqueNums(c,[c+a>0?Math.round(c+a/10):c+2, c-10>0?c-10:c+10, c+5]),
        a+"% of "+b+": "+a+"/100 × "+b+" = "+c+".")); }
      return out; } },
  { id:13, lvl:2, icon:"⚖️", pill:"violet", viz:"allig",
    ex:["rice at 30 & 45, mean 40","dear − mean: 45 − 40 = 5","mean − cheap: 40 − 30 = 10","ratio cheap : dear = 5 : 10 = 1 : 2 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const a=ri(2,12)*10, b=a+ri(1,6)*10; const m=(a+b)/2;
      out.push(mkQ(t("q.avg",{a:a,b:b}), m, uniqueNums(m,[m+5, m-5, m+10]),
        "("+a+" + "+b+") ÷ 2 = "+m+".")); }
      return out; } },
  { id:14, lvl:3, icon:"🟦", pill:"amber", viz:"sq",
    ex:["35² → 3 × 4 | 25","= 12 | 25 = 1225 ✓","47² near 50: 25−3 | 09","= 22 | 09 = 2209 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){
      if(Math.random()<0.5){ const n=ri(1,9), a=n*10+5;
        out.push(mkQ(t("q.sq",{a:a}), a*a, [(n-1)*10+5===a?a*a+100:(n-1)*10+5===0?100:((n-1)*10+5)**2, a*a+100, a*a-100].filter(x=>x>0&&x!==a*a),
          n+" × "+(n+1)+" | 25 → "+(a*a)+"."));
      } else { const r=ri(4,15), n=r*r;
        out.push(mkQ("√"+n, r, uniqueNums(r,[r+1, r-1<2?r+2:r-1, r+2]),
          r+"² = "+n+".")); } }
      return out; } },
  { id:15, lvl:3, icon:"🧊", pill:"teal", viz:"cube",
    ex:["11³ → row 1 3 3 1 → 1331 ✓","∛13824 → groups: 13 | 824","ends in 4 → root ends in 4","2³ = 8 < 13 < 27 = 3³ → 24 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){
      if(Math.random()<0.5){ const a=ri(2,9);
        out.push(mkQ(t("q.cube",{a:a}), a**3, uniqueNums(a**3,[(a+1)**3, (a-1)**3, a**3+10]),
          a+"³ = "+a+" × "+a+" × "+a+" = "+(a**3)+"."));
      } else { const r=ri(2,10), n=r**3;
        out.push(mkQ("∛"+n, r, uniqueNums(r,[r+1, r-1<2?r+2:r-1, r+2]),
          "groups of three digits: "+r+"³ = "+n+".")); } }
      return out; } },
  { id:16, lvl:3, icon:"➗", pill:"violet", viz:"div",
    ex:["1234 ÷ 98","98 = 100 − 2 → carry +2 through the columns","quotient 12, remainder 58","check: 98 × 12 + 58 = 1234 ✓"],
    gen(){ const out=[]; for(let i=0;i<5;i++){ const b=[8,9,11,12,15,25][ri(0,5)], k=ri(6,19); const a=b*k;
      out.push(mkQ(t("q.quotient",{a:a,b:b}), k, uniqueNums(k,[k+1, k-1<2?k+3:k-1, k+2]),
        b+" × "+k+" = "+a+" → quotient "+k+".")); }
      return out; } }
];
function lessonById(id) { return LESSONS.find(l => l.id === id) || LESSONS[0]; }
function lessonTitle(l) { return t("L" + l.id + "t"); }
function lessonSum(l) { return t("L" + l.id + "s"); }
function lessonIdea(l) { return t("L" + l.id + "i"); }
function lessonTrap(l) { return t("L" + l.id + "r"); }
const SU_MAP = {1:["s10"],3:["s2"],4:["s15"],5:["u12"],6:["s2","s1"],7:["u12","s15"],8:["s2"],9:["u1"],10:["s1","s14"],11:["s3"],12:["u1"],13:["s11"],14:["s10"],15:["s10"],16:["s4"]};
function lessonSutra(l) {
  const codes = SU_MAP[l.id];
  if (!codes) return "";
  return codes.map(c => { const s = SUTRAS.find(x => x[0] === c); return s[1] + " · " + t(c); }).join("   +   ");
}
