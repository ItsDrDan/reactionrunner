/* Reaction Runner chemistry check: node tools/check.js
   Loads data.js + core.js in Node and checks, with its OWN parser and balancer (not the game's):
   1. data.js matches Reaction Rumble and Periodic Pursuit (drift warning if a source clone changed; run tools/sync.js)
   2. every equation: the game's coefficients balance every element, are whole numbers ≥ 1, are the lowest set (gcd 1),
      and equal the smallest set found by a brute-force search
   3. every equation's structure matches its type label (classify) and the type-gate reasons never call a wrong type right
   4. gradeBal: right answer passes; doubled answer → "lowest"; every one-box change → "count" with true atom counts
   5. product gates (Periodic Pursuit RXNS): the right product balances the equation and matches its full equation;
      ionic products are neutral; every wrong product leaves the equation unbalanced or not neutral; Reaction Rumble agrees
   6. activity gates: every call matches the questionbank activity series (independent order)
   7. solubility: every compound against an independent green-sheet function, and the game's solInfo against Reaction Rumble's greenSol
   8. net ionic: atoms AND charge balance, the spectators really are on both sides, the solid really is insoluble, every wrong choice differs
   9. levels: each Learn/Run level and the Endless Run makes 300 gates for both courses without errors, every gate has a hint and a why,
      every choice lane has a reason, exactly one lane is right */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), gh = path.join(root, '..');
global.RR_DATA = require(path.join(root, 'data.js'));
global.RR_EXTRA = require(path.join(root, 'extra.js'));   /* Runner-only equations, merged by core.js */
const RR = require(path.join(root, 'core.js'));
let fails = 0, warns = 0; const bad = m => { fails++; if (fails < 80) console.log('  ✗ ' + m); }, warn = m => { warns++; console.log('  ! ' + m); };

/* ---------- independent formula parser (handles ( ), unicode subscripts, hydrate dots) ---------- */
function parse(f) {
  f = String(f).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/\(\w+\)$/, ''); /* drop a trailing state */
  const tok = f.match(/[A-Z][a-z]?|\d+|\(|\)/g) || [], st = [{}];
  for (let i = 0; i < tok.length; i++) {
    const t = tok[i], nx = tok[i + 1], n = /^\d+$/.test(nx || '') ? +nx : 1;
    if (t === '(') st.push({});
    else if (t === ')') { const g = st.pop(), top = st[st.length - 1]; for (const k in g) top[k] = (top[k] || 0) + g[k] * n; if (n !== 1 || /^\d+$/.test(nx || '')) i++; }
    else if (/^[A-Z]/.test(t)) { const top = st[st.length - 1]; top[t] = (top[t] || 0) + n; if (/^\d+$/.test(nx || '')) i++; }
  }
  if (st.length !== 1) throw Error('bad formula ' + f); return st[0];
}
const g2 = (a, b) => b ? g2(b, a % b) : a;
function balanced(r, p, c) { const L = {}, R = {}; r.forEach((f, i) => { for (const [e, n] of Object.entries(parse(f))) L[e] = (L[e] || 0) + n * c[i]; });
  p.forEach((f, i) => { for (const [e, n] of Object.entries(parse(f))) R[e] = (R[e] || 0) + n * c[r.length + i]; });
  return Object.keys({ ...L, ...R }).every(e => L[e] === R[e]); }
/* brute force: smallest total coefficient set that balances (coefficients 1..maxC) */
function brute(r, p, maxC) { const n = r.length + p.length, c = Array(n).fill(1); let best = null;
  (function rec(i) { if (best) return; if (i === n) { if (balanced(r, p, c)) best = c.slice(); return; } for (let v = 1; v <= maxC && !best; v++) { c[i] = v; rec(i + 1); } })(0);
  return best; }

/* ---------- 1. data drift ---------- */
console.log('1. data.js vs the source games');
try { const { build } = require('./sync.js'); const now = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
  if (build() !== now) warn('data.js differs from Reaction Rumble / Periodic Pursuit now: run node tools/sync.js, then re-run this check'); else console.log('  data.js is in step'); }
catch (e) { warn('source clones not found (' + e.message.split('\n')[0] + '): drift not checked'); }

/* ---------- 2. equations ---------- */
console.log('2. Equations (' + RR.RX.length + ')');
for (const rx of RR.RX) {
  const c = rx.coef, t = RR.eqTxt(rx, c);
  if (!c.every(v => Number.isInteger(v) && v >= 1)) bad(`${t}: coefficients not whole numbers ≥ 1`);
  if (!balanced(rx.r, rx.p, c)) bad(`${t}: not balanced`);
  if (c.reduce(g2) !== 1) bad(`${t}: not lowest whole numbers`);
  const b = rx.max <= 9 && rx.n <= 4 ? brute(rx.r, rx.p, 9) : null;
  if (b && b.join() !== c.join()) bad(`${t}: brute force finds ${b.join(',')}`);
}
const big = RR.RX.filter(r => r.max > 9);
console.log(`  checked; brute force on ${RR.RX.filter(r => r.max <= 9 && r.n <= 4).length}; ${big.length} have a coefficient over 9 (CHEM 1A hard pool only)`);

/* ---------- 3. types ---------- */
console.log('3. Types');
for (const rx of RR.RX) {
  if (RR.classify(rx.r, rx.p) !== rx.t) bad(`${rx.cat}: ${RR.eqTxt(rx)} looks like ${RR.classify(rx.r, rx.p)}`);
  for (const t of RR.TYPES) if (t !== rx.t && !RR.typeWhyNot(rx, t)) bad(`no reason for ${t} on ${RR.eqTxt(rx)}`);
}

/* ---------- 4. gradeBal ---------- */
console.log('4. Grading coefficients');
for (const rx of RR.RX) {
  const c = rx.coef;
  if (!RR.gradeBal(rx, c).ok) bad(`right answer rejected: ${RR.eqTxt(rx, c)}`);
  const d = RR.gradeBal(rx, c.map(v => v * 2)); if (d.slip !== 'lowest') bad(`doubled not caught as lowest: ${RR.eqTxt(rx, c)}`);
  if (RR.gradeBal(rx, c.map((v, i) => i ? v : 0)).slip !== 'blank') bad('blank box not caught');
  c.forEach((v, i) => { const w = c.slice(); w[i] = v + 1; const g = RR.gradeBal(rx, w);
    if (g.ok || g.slip !== 'count' || !g.lines.length) { bad(`one-box change passed: ${RR.eqTxt(rx, w)}`); return; }
    for (const ln of g.lines) { const m = ln.match(/^([A-Z][a-z]?): (\d+) on the left, (\d+) on the right/); if (!m) continue;
      let L = 0, R = 0; rx.r.forEach((f, j) => L += (parse(f)[m[1]] || 0) * w[j]); rx.p.forEach((f, j) => R += (parse(f)[m[1]] || 0) * w[rx.r.length + j]);
      if (L !== +m[2] || R !== +m[3]) bad(`count line wrong for ${RR.eqTxt(rx, w)}: "${ln}" (really ${L}/${R})`); }
  });
}

/* ---------- 5. products ---------- */
console.log('5. Product gates (' + RR.PROD.length + ')');
/* ion charges for the neutrality check (independent short list) */
const Q = { Li: 1, Na: 1, K: 1, Ag: 1, NH4: 1, H: 1, Mg: 2, Ca: 2, Ba: 2, Sr: 2, Zn: 2, Cu: 2, Fe: 2, Pb: 2, Al: 3, Cl: -1, Br: -1, I: -1, F: -1, NO3: -1, OH: -1, SO4: -2, CO3: -2, S: -2, O: -2, PO4: -3, N: -3 };
const TYPE2 = { Fe: [2, 3], Cu: [1, 2], Pb: [2, 4] }; /* Type II metals: any of their usual charges */
function neutral(f) { /* returns true/false for a simple binary or one-polyatomic ionic formula, null if not ionic-looking */
  const s = f.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)); const m = s.match(/^(NH4|[A-Z][a-z]?)(\d*)(?:\((\w+)\)(\d+)|([A-Z][a-z]?\d*[A-Z]?[a-z]?\d*))$/);
  if (!m) return null; const cat = m[1], cn = +(m[2] || 1); let an, anN;
  if (m[3]) { an = m[3]; anN = +m[4]; } else { const a = m[5].match(/^([A-Z][a-z]?(?:\d*[A-Z][a-z]?)?\d?)$/); if (!a) return null; an = m[5]; anN = 1;
    const sm = an.match(/^([A-Z][a-z]?)(\d+)$/); if (sm && !Q[an]) { an = sm[1]; anN = +sm[2]; } }
  if (!(cat in Q) || !(an in Q) || Q[cat] <= 0 || Q[an] >= 0 || cat === 'H') return null;
  return (TYPE2[cat] || [Q[cat]]).some(q => q * cn + Q[an] * anN === 0);
}
const rumble = {}; RR.RX.forEach(rx => { rumble[rx.r.slice().sort().join('+')] = rx; });
const side = (s) => s.split(' + ').map(t => { const m = t.trim().match(/^(\d+)\s+(.+)$/); return m ? [+m[1], m[2]] : [1, t.trim()]; });
for (const it of RR.PROD) {
  const [Ls, Rs] = it.eq.split(' → '); const fill = x => [side(Ls), side(Rs)].map(sd => sd.map(([n, f]) => [n, f === '?' ? x : f]));
  const ok = x => { const [L, R] = fill(x); return balanced(L.map(a => a[1]), R.map(a => a[1]), L.map(a => a[0]).concat(R.map(a => a[0]))); };
  if (!ok(it.right)) bad(`${it.eq}: right product ${it.right} does not balance`);
  const fullNoStates = it.full.replace(/\((s|l|g|aq)\)/g, ''); if (!fullNoStates.includes(it.right)) bad(`${it.eq}: full equation ${it.full} does not contain ${it.right}`);
  if (neutral(it.right) === false) bad(`${it.eq}: ${it.right} is not neutral`);
  for (const w of Object.keys(it.wrong)) { if (ok(w) && neutral(w) !== false) bad(`${it.eq}: wrong product ${w} also balances and is not shown to be wrong`); if (!it.wrong[w]) bad(`${it.eq}: no reason for ${w}`); }
  const reac = side(Ls).map(a => a[1].replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).sort().join('+'); const rr = rumble[reac];
  if (rr) { const asc = it.right.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)); if (!rr.p.includes(asc) && !(asc === 'H2O' && rr.p.includes('H2O'))) bad(`${it.eq}: Reaction Rumble makes ${rr.p.join(' + ')}, not ${it.right}`); }
}

/* ---------- 6. activity ---------- */
console.log('6. Activity gates (' + RR.ACT.length + ')');
const qb = path.join(gh, 'questionbank', 'data', 'activity-series.json');
let order = null; try { const j = JSON.parse(fs.readFileSync(qb, 'utf8')); order = j.metals.map(m => m.replace('₂', '')); } catch (e) { warn('questionbank activity-series.json not found: using the method-card list'); order = RR.SERIES; }
const hal = ['F', 'Cl', 'Br', 'I'];
for (const a of RR.ACT) {
  let yes;
  if (a.ion === 'H2O') yes = ['Li', 'Rb', 'K', 'Ba', 'Ca', 'Na'].includes(a.m);
  else if (hal.includes(a.m)) yes = hal.indexOf(a.m) < hal.indexOf(a.ion);
  else { const i = order.indexOf(a.m), j = order.indexOf(a.ion); if (i < 0 || j < 0) { bad(`${a.q}: ${a.m} or ${a.ion} not on the series`); continue; } yes = i < j; }
  if (yes !== a.yes) bad(`${a.q}: game says ${a.yes ? 'reacts' : 'no reaction'}`);
  if (!a.why) bad(`${a.q}: no reason`);
}
/* the class list must keep the questionbank order */
const sub = order.filter(m => RR.SERIES.includes(m)); if (sub.join() !== RR.SERIES.join()) bad('class activity list order differs from questionbank: ' + RR.SERIES.join() + ' vs ' + sub.join());

/* ---------- 7. solubility ---------- */
console.log('7. Solubility (' + RR.SOL.length + ')');
function green(f) { /* independent: cation + anion → soluble? */
  const cats = ['NH4', 'Hg2', 'Li', 'Na', 'K', 'Ag', 'Pb', 'Ba', 'Ca', 'Sr', 'Mg', 'Cu', 'Fe', 'Zn', 'Al'];
  const s = f.replace(/^\(NH4\)/, 'NH4'); const c = cats.find(x => s.startsWith(x)); if (!c) return null; const rest = s.slice(c.length).replace(/^\d*\(?/, '');
  const an = ['C2H3O2', 'ClO3', 'ClO4', 'NO3', 'SO4', 'SO3', 'CO3', 'PO4', 'CrO4', 'C2O4', 'OH', 'Cl', 'Br', 'I', 'F', 'S', 'O'].find(x => rest.startsWith(x)); if (!an) return null;
  if (['Li', 'Na', 'K', 'NH4'].includes(c)) return true;
  if (['NO3', 'C2H3O2', 'ClO3', 'ClO4'].includes(an)) return true;
  if (['Cl', 'Br', 'I'].includes(an)) return !['Ag', 'Pb', 'Hg2'].includes(c);
  if (an === 'F') return !['Mg', 'Ca', 'Sr', 'Ba', 'Pb'].includes(c);
  if (an === 'SO4' || an === 'SO3') return !['Ca', 'Sr', 'Ba', 'Pb', 'Ag'].includes(c);
  if (an === 'S' || an === 'O') return ['Ca', 'Sr', 'Ba'].includes(c);
  return false; /* CO3, PO4, CrO4, C2O4, OH */
}
for (const s of RR.SOL) { const g = green(s.f); if (g === null) warn(`${s.f}: independent check cannot read it`); else if (g !== s.sol) bad(`${s.f}: game says ${s.sol ? 'soluble' : 'solid'}`); if (!RR.SOLWHY[s.r]) bad(`${s.f}: no rule text ${s.r}`); }
/* the game's solInfo vs Reaction Rumble's own greenSol (extracted from reactions/index.html) */
try { const src = fs.readFileSync(path.join(gh, 'reactions', 'index.html'), 'utf8'); const i = src.indexOf('function greenSol('); let j = src.indexOf('\n return null}', i) + 14;
  const greenSol = new Function(src.slice(i, j) + '\nreturn greenSol;')(); let n = 0;
  const all = new Set(); RR.RX.forEach(rx => rx.r.concat(rx.p).forEach(f => all.add(f))); RR.SOL.forEach(s => all.add(s.f));
  for (const f of all) { const a = greenSol(f), b = RR.solInfo(f); const av = a === null ? null : a === 'aq', bv = b ? b.sol : null; if (av !== bv) bad(`${f}: Reaction Rumble greenSol ${a}, game ${bv}`); n++; }
  console.log(`  solInfo matches Reaction Rumble's greenSol on ${n} formulas`);
} catch (e) { warn('could not load Reaction Rumble greenSol: ' + e.message); }

/* ---------- 8. net ionic ---------- */
console.log('8. Net ionic (' + RR.NET.length + ')');
function ionSide(s) { return s.split(' + ').map(t => { t = t.trim(); const m = t.match(/^(\d+)\s+(.+)$/); const n = m ? +m[1] : 1, sp = (m ? m[2] : t);
  const st = (sp.match(/\((aq|s|l|g)\)$/) || [])[1]; const core = sp.replace(/\((aq|s|l|g)\)$/, '');
  const ch = core.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/); let q = 0, body = core; if (ch) { q = (ch[1] ? +[...ch[1]].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).join('') : 1) * (ch[2] === '⁺' ? 1 : -1); body = core.slice(0, core.length - ch[0].length); }
  return { n, body, q, st }; }); }
function eqOk(eq) { const [L, R] = eq.split(' → ').map(ionSide), A = {}, B = {}; let qL = 0, qR = 0;
  L.forEach(x => { for (const [e, k] of Object.entries(parse(x.body))) A[e] = (A[e] || 0) + k * x.n; qL += x.q * x.n; });
  R.forEach(x => { for (const [e, k] of Object.entries(parse(x.body))) B[e] = (B[e] || 0) + k * x.n; qR += x.q * x.n; });
  return { atoms: Object.keys({ ...A, ...B }).every(e => A[e] === B[e]), charge: qL === qR, L, R }; }
for (const it of RR.NET) {
  const ch = RR.netChoices(it), r = eqOk(ch.right.t);
  if (!r.atoms || !r.charge) bad(`${ch.right.t}: atoms ${r.atoms} charge ${r.charge}`);
  if (green(it.solid) !== false) bad(`${it.solid} is not insoluble by the green sheet`);
  if (green(it.other) !== true) bad(`${it.other} is not soluble by the green sheet`);
  if (!it.rx.r.every(f => green(f) === true)) bad(`${RR.eqTxt(it.rx)}: a reactant is not soluble`);
  const ci = eqOk(RR.completeIonic(it)); if (!ci.atoms || !ci.charge) bad(`complete ionic does not balance: ${RR.completeIonic(it)}`);
  /* spectators: every (aq) ion on the right appears with the same count on the left */
  const cnt = sd => { const m = {}; sd.filter(x => x.st === 'aq').forEach(x => { const k = x.body + x.q; m[k] = (m[k] || 0) + x.n; }); return m; };
  const cl = cnt(ci.L), cr = cnt(ci.R); for (const k in cr) if (cl[k] !== cr[k]) bad(`${RR.eqTxt(it.rx)}: spectator ${k} is ${cr[k]} on the right, ${cl[k]} on the left`);
  /* the net ionic = complete ionic minus the spectators (reduced) */
  const left = {}; for (const k in cl) { const v = cl[k] - (cr[k] || 0); if (v) left[k] = v; } const net = r.L.filter(x => x.st === 'aq'); const gg = Object.values(left).reduce(g2, 0) || 1;
  const sol = ci.R.find(x => x.st === 's'); const k = g2(gg, sol.n);
  if (net.length !== Object.keys(left).length || net.some(x => left[x.body + x.q] / k !== x.n)) bad(`${ch.right.t} is not complete ionic minus spectators (${JSON.stringify(left)})`);
  for (const w of ch.wrong) { if (w.t === ch.right.t) bad(`wrong choice equals right: ${w.t}`); if (!w.why) bad('wrong choice without a reason'); }
}

/* ---------- 9. levels ---------- */
console.log('9. Levels');
const lv = [...RR.LEARN.map(l => ['Learn ' + l.t, l]), ...RR.RUN.map(l => ['Run ' + l.t, l]), ['Endless', RR.ENDLESS]];
const ids = new Set(); for (const [, l] of lv) { if (ids.has(l.id + (l.coach ? 'L' : ''))) bad('duplicate id ' + l.id); ids.add(l.id + (l.coach ? 'L' : '')); }
for (const course of ['3A', '1A']) for (const [t, l] of lv) {
  const R = RR.rng(12345); let last = '';
  for (let i = 0; i < 300; i++) { const k = RR.nextKind(l, R, last); last = k; let g; try { g = RR.makeGate(k, R, { course, pool: l.pool, types: l.types }); } catch (e) { bad(`${course} ${t}: ${k} throws ${e.message}`); break; }
    if (!g.hint || !g.why || !g.method || !g.topic) bad(`${course} ${t}: ${k} gate missing hint/why/method`);
    if (k === 'atoms') { const tot = Object.values(g.need).reduce((x, y) => x + y, 0); if (tot < 3 || tot > 10 || Object.keys(g.need).includes(g.decoy)) bad(`${t}: atom gate ${g.label} needs ${JSON.stringify(g.need)}, decoy ${g.decoy}`);
      const back = {}; for (const [e, n] of Object.entries(RR.atoms(g.f))) back[e] = n * g.n; if (JSON.stringify(back) !== JSON.stringify(g.need)) bad(`${t}: atom gate count wrong for ${g.label}`); continue; }
    if (k === 'bal') { if (course === '3A' && g.rx.max > 8) bad(`${course} ${t}: coefficient ${g.rx.max} in CHEM 3A`); if (g.rx.n > 5) bad(`${t}: ${g.rx.n} species`); continue; }
    if (g.lanes.filter(x => x.ok).length !== 1) bad(`${course} ${t}: ${k} gate has ${g.lanes.filter(x => x.ok).length} right lanes`);
    if (g.lanes.some(x => !x.why)) bad(`${course} ${t}: ${k} lane without a reason`);
    if (new Set(g.lanes.map(x => x.t)).size !== g.lanes.length) bad(`${course} ${t}: ${k} duplicate lanes`);
    if (k === 'type' && g.lanes.some(x => x.type === 'cb' && !x.ok && g.rx.r.includes('O2'))) bad(`${t}: combustion offered as a wrong lane with O2`);
    if (k === 'act' && course === '3A' && g.it.c !== '3A') bad(`${t}: CHEM 1A activity item in CHEM 3A`);
  }
}
for (const l of RR.RUN) { if (!(l.n > 0) || !(l.spd > 0)) bad(`Run ${l.t}: n/spd missing`); }
if (RR.starsFor(0) !== 3 || RR.starsFor(1) !== 2 || RR.starsFor(2) !== 1) bad('stars');

/* ---------- 10. Skill Check + saved mistakes ---------- */
console.log('10. Skill Check + mistakes');
for (const course of ['3A', '1A']) {
  const R = RR.rng(777);
  for (let i = 0; i < 150; i++) {
    const set = RR.skillSet(course, R), keys = set.map(RR.keyOf);
    if (set.length !== 10) bad(`${course} skill set has ${set.length} questions`);
    if (new Set(keys).size !== keys.length) bad(`${course} skill set repeats a question: ${keys.join(' / ')}`);
    if (set.map(g => g.kind).join() !== RR.SKILL_SET.map(x => x[0]).join()) bad(`${course} skill set out of order`);
    for (const g of set) {
      if (course === '3A' && g.kind === 'bal' && g.rx.max > 8) bad(`3A skill check balance with coefficient ${g.rx.max}`);
      if (course === '3A' && g.kind === 'act' && g.it.c !== '3A') bad('CHEM 1A activity item in a 3A skill check');
    }
  }
  /* every item of every kind can be saved and rebuilt, and has a "same trap" partner */
  const lists = { bal: RR.balPool('any', course), type: RR.RX, prod: RR.PROD, act: RR.ACT.filter(a => course === '1A' || a.c === '3A'), sol: RR.SOL, net: RR.NET };
  for (const [kind, list] of Object.entries(lists)) for (const item of list) {
    const g = RR.makeGate(kind, R, { course, item }), key = RR.keyOf(g);
    if (!key) { bad(`${kind} item without a key`); continue; }
    const back = RR.fromKey(kind, key, R, { course }); if (!back || RR.keyOf(back) !== key) bad(`${kind} ${key}: does not rebuild`);
    const like = RR.likeGate(kind, key, R, { course });
    if (!like || like.kind !== kind || RR.keyOf(like) === key) bad(`${kind} ${key}: no new question like it`);
    else if (kind === 'bal' && course === '3A' && like.rx.max > 8) bad(`3A: like-question for ${key} has coefficient ${like.rx.max}`);
  }
}
/* boss walls: one reaction, 3 steps that agree with each other */
for (const course of ['3A', '1A']) { const R = RR.rng(99); for (let i = 0; i < 200; i++) { const [g1, g2, g3] = RR.bossChain(R, { course });
  if (g1.kind !== 'bal' || g2.kind !== 'sol' || g3.kind !== 'net') bad('boss chain kinds');
  if (g1.rx.max < 2 || (course === '3A' && g1.rx.max > 8)) bad(`boss balance ${RR.eqTxt(g1.rx)} has max ${g1.rx.max}`);
  if (g2.lanes.filter(l => l.ok).length !== 1 || g2.lanes.find(l => l.ok).t !== RR.sub(g3.it.solid)) bad('boss solid lane does not match the net ionic solid');
  if (g3.it.rx !== g1.rx) bad('boss steps use different reactions'); } }
/* every target an atom gate can ask for parses */
for (const f of RR.BUILD) { try { RR.atoms(f); } catch (e) { bad('atom gate target does not parse: ' + f); } }
/* the page wires it up */
{ const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const s of ["id:'check'", 'function quizStart(', 'function saveMistake(', 'function mistResult(', "['check',", "['fix',", 'Skill Check (10 test-style questions'])
    if (!html.includes(s)) bad('index.html is missing ' + s);
  /* lane-gate hint text must survive spawnGate (v1.0–1.3 showed "💡 false") */
  if (!html.includes("if(typeof g.hint==='string')g.clue=g.hint;") || !html.includes("'💡 '+(g.clue||g.hint)")) bad('lane-gate hint text is not kept in g.clue');
  /* v1.6 review fixes stay in */
  if (/onerror="[^"]*JSON\.stringify/.test(html)) bad('an onerror attribute uses JSON.stringify (double quotes end the attribute: syntax error on load)');
  if (!html.includes('stepCoef(i,d>=450?-1:1)')) bad('hold-to-subtract must be decided on pointerup (iPhone Safari skips the hold timer)');
  if (!html.includes("performance.now()-(S.crashT||0)<900")) bad('crash explanation lost its 0.9 s guard against a Lock tap');
  if (/px system-ui,sans-serif`/.test(html.split('<script>').slice(1).join(''))) bad('canvas words should use FF (the page font); system-ui stays only for emoji/symbol glyphs');
  if (!html.includes('BALLC.get(key)') || !html.includes('function w100(')) bad('atom sprite cache or text-width cache is missing');
  if (!/function planObstacles\(/.test(html) || !html.includes("S.objs=S.objs.filter(o=>!((o.k==='ob'||o.k==='coin')&&o.z>S.dist-1&&o.z<g.at+8))")) bad('obstacle stretch must be cleared in front of every gate');
  if (!/S\.mode==='learn'\|\|S\.mode==='check'/.test(html)) bad('Runner School and the Skill Check must stay obstacle-free');
  if (!html.includes('function startFocus(') || !html.includes("if(l.focus){")) bad('Focus Run must stay a one-off level (no stars written)');
  /* 2026-12-18 Fable fixes */
  { const nb = RR.RX.find(r => r.r[0] === 'NaHCO3'); if (nb && RR.gradeBal(nb, nb.coef.map((v, i) => i === 3 ? 1 : v === 2 && i === 2 ? 2 : v)).lines.some(l => /as one unit/.test(l))) bad('gradeBal must not treat CO3 as a unit in 2 NaHCO3 → Na2CO3 + CO2 + H2O'); }
  RR.SOL.filter(x => /SO3/.test(x.f) && !/SO4/.test(x.f)).forEach(x => { if (x.r !== 'co3') bad(`${x.f} (a sulfite) must use the carbonate-line reason, not ${x.r}`); });
  if (!html.includes("!(t==='cb'&&rx.r.includes('O2'))")) bad('Present to class must not offer Combustion as a wrong choice for O2 combinations');
  if (!html.includes("S.gate.passed||z>S.gate.at+14)S.objs.push({k:'spill'")) bad('spills must not land in front of an open question');
  if (!html.includes('<script src="extra.js"></script>') || !html.includes('S.used||(S.used=new Set())')) bad('extra.js must load and the no-repeat picker must stay');
  ['runSummary()','renderMastery()','renderToday()','id="bigBtn"'].forEach(k => { if (!html.includes(k)) bad('missing ' + k); });
  /* zones and flame-test colors point at real levels and badges */
  { const zm = html.match(/const ZONE=(\{[^}]*\})/), th = html.match(/const TH=\{([\s\S]*?)\};/);
    const zones = th ? [...th[1].matchAll(/^ (\w+):\{name/gm)].map(m => m[1]) : [];
    if (!zm || zones.length < 7) bad('zone themes missing');
    else { const ZONE = Function('return ' + zm[1])(); for (const [lv, z] of Object.entries(ZONE)) { if (!RR.RUN.some(l => l.id === lv)) bad('zone for unknown level ' + lv); if (!zones.includes(z)) bad('unknown zone ' + z); } }
    const badges = [...html.matchAll(/\['(\w+)','[^']+','[^']+',j=>/g)].map(m => m[1]);
    for (const m of html.matchAll(/\['\w+','[A-Z][a-z]+','(\w+)',\['#/g)) if (!badges.includes(m[1])) bad('flame-test color unlocked by unknown badge ' + m[1]); }
  /* every atom-gate target has a tray model with the right atoms */
  const i = html.indexOf('const MOL='), j = html.indexOf('};', i) + 2;
  if (i < 0) bad('index.html has no MOL tray models');
  else { const MOL = Function(html.slice(i, j).replace('const MOL=', 'return ').replace(/;$/, ''))();
    for (const f of RR.BUILD) { const m = MOL[f]; if (!m) { bad('no tray model for ' + f); continue; }
      const want = RR.atoms(f), got = {}; m[0].forEach(([e]) => got[e] = (got[e] || 0) + 1);
      if (JSON.stringify(Object.entries(want).sort()) !== JSON.stringify(Object.entries(got).sort())) bad(`tray model for ${f} has ${JSON.stringify(got)}`);
      m[1].forEach(([x, y]) => { if (!m[0][x] || !m[0][y]) bad('tray model bond out of range: ' + f); }); } } }

console.log(fails ? `\n✗ ${fails} problem(s), ${warns} warning(s)` : `\n✓ All checks passed (${warns} warning(s))`);
process.exit(fails ? 1 : 0);
