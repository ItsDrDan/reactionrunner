/* Reaction Runner CORE (no DOM): gates, grading and levels. Loaded by index.html (after data.js) and by tools/check.js in Node.
   Reused, not rewritten:
   - equations, ions, solubility, type recipes, activity salts, videos: data.js (copied from Reaction Rumble and Periodic Pursuit by tools/sync.js)
   - atoms() and solve(): Reaction Rumble's formula parser and balancer (reactions/index.html), copied unchanged
   - activity series order: methods.v1.js 'redox.activity' (Dr. Dan's class list)
   Gate kinds: bal (balance), type (reaction type), prod (missing product), act (does it react?), sol (precipitate or not?), net (net ionic). */
(function (root) {
'use strict';
const D0 = root.RR_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
/* Reaction Runner's own additions (extra.js): more equations and the ions of their precipitates. data.js stays generated. */
const EX = root.RR_EXTRA || (typeof require !== 'undefined' ? (() => { try { return require('./extra.js'); } catch (e) { return null; } })() : null);
const D = EX ? Object.assign({}, D0, { RX: D0.RX.concat(EX.RX || []), IONRAW: D0.IONRAW + (EX.IONRAW ? '|' + EX.IONRAW : '') }) : D0;
const gcd = (a, b) => b ? gcd(b, a % b) : a;

/* ---------- Reaction Rumble's parser and balancer (unchanged) ---------- */
function atoms(s){let i=0;function parse(){let o={};while(i<s.length&&s[i]!==')'){if(s[i]==='('){i++;let inner=parse();if(s[i++]!==')')throw Error('Unclosed formula');let n=number();for(let[k,v]of Object.entries(inner))o[k]=(o[k]||0)+v*n}else{let m=s.slice(i).match(/^[A-Z][a-z]?/);if(!m)throw Error('Check element symbols and parentheses');i+=m[0].length;o[m[0]]=(o[m[0]]||0)+number()}}return o}function number(){let m=s.slice(i).match(/^\d+/);if(m){i+=m[0].length;return +m[0]}return 1}let a=parse();if(i!==s.length)throw Error('Check formula');return a}
function solve(r,p){let f=r.concat(p),els=[...new Set(f.flatMap(x=>Object.keys(atoms(x))))],n=f.length,rows=els.map(e=>f.map((v,j)=>(j<r.length?1:-1)*(atoms(v)[e]||0)));let best=null;function attempt(last){let a=rows.map(row=>row.slice(0,-1).concat([-row[n-1]*last]));let rank=0;for(let col=0;col<n-1;col++){let pivot=a.findIndex((row,j)=>j>=rank&&Math.abs(row[col])>1e-8);if(pivot<0)continue;[a[rank],a[pivot]]=[a[pivot],a[rank]];let val=a[rank][col];for(let j=col;j<n;j++)a[rank][j]/=val;for(let k=0;k<a.length;k++)if(k!==rank){let v=a[k][col];for(let j=col;j<n;j++)a[k][j]-=v*a[rank][j]}rank++}if(rank<n-1)return null;let x=Array(n).fill(0);x[n-1]=last;for(let j=rank-1;j>=0;j--){let col=a[j].findIndex((v,k)=>k<n-1&&Math.abs(v)>1e-8);if(col<0){if(Math.abs(a[j][n-1])>1e-8)return null;continue}x[col]=a[j][n-1]-a[j].slice(col+1,n-1).reduce((t,v,k)=>t+v*x[col+1+k],0)}return x.every(v=>v>0&&Math.abs(v-Math.round(v))<1e-7)?x.map(Math.round):null}for(let k=1;k<=48;k++){best=attempt(k);if(best)break}if(!best)throw Error('Cannot balance '+f.join(','));let g=best.reduce(gcd);return best.map(x=>x/g)}

/* ---------- display helpers ---------- */
const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
/* ASCII formula → subscripts: digits right after a letter or ")" */
const sub = f => String(f).replace(/([A-Za-z)])(\d+)/g, (m, a, n) => a + [...n].map(d => SUB[d]).join(''));
/* "Pb^2+" → "Pb²⁺", "NO3^-" → "NO₃⁻" */
const ionTxt = s => { const [b, c] = s.split('^'); return sub(b) + (c || '').replace(/[0-9+-]/g, ch => SUP[ch]); };
const coefTxt = (c, f) => (c > 1 ? c + ' ' : '') + f;

/* ---------- the five class types (Neutralization and Gas evolution count as double displacement, as in Reaction Rumble) ---------- */
const TYPES = ['comb', 'dec', 'sd', 'dd', 'cb'];
const TNAME = { comb: 'Combination', dec: 'Decomposition', sd: 'Single displacement', dd: 'Double displacement', cb: 'Combustion' };
const TSHORT = { comb: 'Combination', dec: 'Decomposition', sd: 'Single disp.', dd: 'Double disp.', cb: 'Combustion' };
const TRECIPE = { comb: 'A + B → AB', dec: 'AB → A + B', sd: 'A + BC → AC + B', dd: 'AB + CD → AD + CB', cb: 'fuel + O₂ → CO₂ + H₂O' };
const CAT2T = { Combination: 'comb', Decomposition: 'dec', 'Single displacement': 'sd', 'Double displacement': 'dd', Neutralization: 'dd', 'Gas evolution': 'dd', Combustion: 'cb' };
const DIATOMIC = ['H2', 'N2', 'O2', 'F2', 'Cl2', 'Br2', 'I2'];
const isEl = f => Object.keys(atoms(f)).length === 1;

/* ---------- equations ---------- */
const RX = D.RX.map((line, i) => {
  const [cat, r, p, hint] = line.split('|');
  const o = { id: i, cat, t: CAT2T[cat], r: r.split(' + '), p: p.split(' + '), hint: hint || '' };
  o.coef = solve(o.r, o.p); o.max = Math.max(...o.coef); o.n = o.r.length + o.p.length;
  return o;
});
/* what the structure says the type is (tools/check.js holds every equation to its label with this) */
function classify(r, p) {
  if (r.includes('O2') && p.length === 2 && p.includes('CO2') && p.includes('H2O') && r.some(f => f !== 'O2' && atoms(f).C && atoms(f).H)) return 'cb';
  if (r.length === 1) return 'dec';
  if (p.length === 1) return 'comb';
  const re = r.filter(isEl).length, pe = p.filter(isEl).length;
  if (re === 1 && pe === 1 && r.length === 2 && p.length === 2) return 'sd';
  if (re === 0 && pe === 0) return 'dd';
  return '?';
}
const eqTxt = (rx, c) => rx.r.map((f, i) => coefTxt(c ? c[i] : 1, sub(f))).join(' + ') + ' → ' + rx.p.map((f, i) => coefTxt(c ? c[rx.r.length + i] : 1, sub(f))).join(' + ');

/* ---------- balance gate: grade the student's coefficients ---------- */
const POLY = ['C2H3O2', 'SO4', 'SO3', 'NO3', 'NO2', 'PO4', 'CO3', 'ClO3', 'ClO4', 'CrO4', 'NH4', 'OH'];
function unitsIn(f, u) { /* how many intact polyatomic units u a formula holds (0 if u is not there as a unit) */
  const m = f.match(new RegExp('\\(' + u + '\\)(\\d*)')); if (m) return +(m[1] || 1);
  const i = f.indexOf(u); if (i < 0) return 0;
  const after = f.slice(i + u.length); if (/^\d/.test(after) && !/^\d*\)/.test(after)) return 0; /* SO42… is not a unit */
  return 1;
}
function countSides(rx, c) {
  const L = {}, R = {}, all = rx.r.concat(rx.p);
  all.forEach((f, i) => { const side = i < rx.r.length ? L : R; for (const [e, n] of Object.entries(atoms(f))) side[e] = (side[e] || 0) + n * (c[i] || 0); });
  const els = []; all.forEach(f => Object.keys(atoms(f)).forEach(e => { if (!els.includes(e)) els.push(e); }));
  return els.map(e => ({ e, L: L[e] || 0, R: R[e] || 0 }));
}
/* returns {ok, slip, lines:[...], tip} ; slips: blank, count, lowest */
function gradeBal(rx, c) {
  if (c.length !== rx.coef.length || c.some(v => !Number.isInteger(v) || v < 1)) return { ok: false, slip: 'blank', lines: ['Every box needs a whole number. A 1 counts: type 1.'], tip: '' };
  const counts = countSides(rx, c), off = counts.filter(x => x.L !== x.R);
  if (!off.length) {
    const g = c.reduce(gcd);
    if (g > 1) return { ok: false, slip: 'lowest', lines: [`Balanced, but every coefficient can be divided by ${g}.`, 'Use the lowest whole numbers: ' + c.map(v => v / g).join(', ') + '.'], tip: '' };
    return { ok: true, slip: '', lines: [], tip: '' };
  }
  const lines = [], all = rx.r.concat(rx.p);
  /* a polyatomic ion that stays whole on both sides: talk about it as one unit (his rule) */
  let usedUnit = null;
  if (rx.t !== 'cb') for (const u of POLY) {
    const inL = rx.r.some(f => unitsIn(f, u)), inR = rx.p.some(f => unitsIn(f, u));
    if (!inL || !inR) continue;
    /* skip a unit that does not stay whole in this reaction (2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O: one CO₃ becomes CO₂) */
    let L0 = 0, R0 = 0; all.forEach((f, i) => { const k = unitsIn(f, u) * rx.coef[i]; if (i < rx.r.length) L0 += k; else R0 += k; }); if (L0 !== R0) continue;
    let L = 0, R = 0; all.forEach((f, i) => { const k = unitsIn(f, u) * c[i]; if (i < rx.r.length) L += k; else R += k; });
    if (L !== R) { lines.push(`${sub(u)} (as one unit): ${L} on the left, ${R} on the right.`); usedUnit = u; break; }
  }
  const uEls = usedUnit ? Object.keys(atoms(usedUnit)) : [];
  off.filter(x => !uEls.includes(x.e)).slice(0, usedUnit ? 2 : 3).forEach(x => lines.push(`${x.e}: ${x.L} on the left, ${x.R} on the right.`));
  if (!lines.length) off.slice(0, 2).forEach(x => lines.push(`${x.e}: ${x.L} on the left, ${x.R} on the right.`));
  let tip = '';
  const diat = all.find(f => DIATOMIC.includes(f) && off.some(x => x.e === Object.keys(atoms(f))[0]));
  if (rx.t === 'cb' && off.some(x => x.e === 'O') && !off.some(x => x.e !== 'O')) tip = 'C and H are done. Now O₂, dead last: count the O atoms on the right, then pick the O₂ number. A fraction? Double every coefficient.';
  else if (rx.t === 'cb') tip = 'Combustion: balance C first, then H, and leave O₂ for dead last.';
  else if (diat) tip = `Change the number in front of ${sub(diat)}, never the small 2 inside it. Coefficients only, never subscripts.`;
  else if (usedUnit) tip = `Keep ${sub(usedUnit)} together and count it as one piece on each side.`;
  else tip = 'Coefficients only, never change subscripts. Recount every atom after each change.';
  return { ok: false, slip: 'count', lines, tip };
}

/* ---------- type gate: why a picked type does not fit ---------- */
function typeWhyNot(rx, pick) {
  const els = rx.r.filter(isEl).map(sub), n = rx.r.length, m = rx.p.length;
  switch (pick) {
    case 'comb': return m > 1 ? `A combination ends with just one product. This one makes ${m}.` : 'A combination joins things into one product.';
    case 'dec': return `A decomposition starts with just one reactant that breaks apart. This one has ${n}.`;
    case 'sd':
      if (rx.t === 'cb') return 'O₂ is an element, but it is not pushing anything out of a compound: the fuel burns and makes CO₂ and H₂O.';
      if (n === 1) return 'A single displacement needs a free element and a compound. This has only one reactant.';
      if (m === 1) return 'Nothing gets pushed out: everything joins into one product. A single displacement makes a new element on the product side.';
      return 'A single displacement needs a free element (like Zn or Cl₂) swapping into a compound. No element stands alone here.';
    case 'dd':
      if (n === 1) return 'Only one reactant: there is nothing to swap partners with.';
      if (els.length) return `A double displacement is two compounds swapping partners (AB + CD → AD + CB). ${els.join(' and ')} ${els.length > 1 ? 'are free elements' : 'is a free element'}.`;
      if (m === 1) return 'Two compounds, but they join into ONE product. A double displacement makes two new compounds.';
      return 'A double displacement is two compounds swapping partners.';
    case 'cb':
      if (!rx.r.includes('O2') && rx.p.includes('O2')) return 'O₂ is made here, not used up. In a combustion, O₂ is a reactant: a fuel burns in it.';
      if (!rx.r.includes('O2')) return 'A combustion is a fuel burning in O₂. There is no O₂ here.';
      return 'A combustion is a fuel burning in O₂ to make CO₂ + H₂O. These products are not CO₂ + H₂O.';
  }
  return '';
}
const typeWhy = rx => `<b>${TNAME[rx.t]}</b> (${TRECIPE[rx.t]}). ` + ({
  comb: `${rx.r.length} reactants join into one product.`,
  dec: 'One reactant breaks apart into simpler pieces.',
  sd: `The free element ${sub(rx.r.find(isEl))} trades places with the element in the compound.`,
  dd: rx.cat === 'Neutralization' ? 'An acid and a base swap partners and make water: a neutralization, which counts as double displacement.' : rx.cat === 'Gas evolution' ? 'Two compounds swap partners and a gas leaves: gas evolution, which counts as double displacement.' : 'The two compounds swap partners: outside with outside, inside with inside.',
  cb: 'A carbon fuel burns in O₂ and makes CO₂ and H₂O.'
})[rx.t];

/* ---------- missing product (Periodic Pursuit RXNS) ---------- */
const PK = { comb: 'comb', dec: 'dec', sd: 'sd', dd: 'dd', cb: 'cb' };
const PROD = D.RXNS.map((a, i) => ({ id: i, t: PK[a[0]], eq: a[1], right: a[2], wrong: a[3], full: a[4], s2: a[5], note: a[6] || '' }));

/* ---------- activity series (methods.v1.js redox.activity, his class list) ---------- */
const SERIES = ['Li', 'K', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
const ACT = [];
['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb', 'Cu', 'Ag', 'Au'].forEach(m => D.SALTS.forEach(([s, ion, lbl]) => {
  if (m === ion) return; if ((m === 'Pb' && (ion === 'H' || ion === 'Sn')) || (m === 'Sn' && ion === 'Pb')) return; /* too close to call on the class list */
  const yes = SERIES.indexOf(m) < SERIES.indexOf(ion), other = ion === 'H' ? 'H₂' : ion;
  ACT.push({ q: `${m}(s) + ${sub(s)}(aq)`, m, ion, yes, c: '3A', why: yes ? `${m} is above ${other} on the activity series, so it pushes out ${lbl}: it reacts.` : `${m} is below ${other} on the activity series, so it cannot push out ${lbl}: no reaction.` });
}));
/* CHEM 1A adds the very active metals with water and the halogens (as in Reaction Rumble) */
['Li', 'K', 'Ca', 'Na', 'Mg', 'Zn', 'Fe', 'Cu', 'Ag'].forEach(m => {
  const yes = SERIES.indexOf(m) <= SERIES.indexOf('Na');
  ACT.push({ q: `${m}(s) + H₂O(l)`, m, ion: 'H2O', yes, c: '1A', why: yes ? `${m} is one of the very active metals at the top of the series (Li, K, Ca, Na): it reacts with water and makes H₂ gas.` : `${m} is below the very active metals (Li, K, Ca, Na), so it does not react with cold water.` });
});
const HAL = ['F', 'Cl', 'Br', 'I'];
[['Cl2', 'Cl'], ['Br2', 'Br'], ['I2', 'I']].forEach(([x, X]) => [['NaCl', 'Cl'], ['NaBr', 'Br'], ['NaI', 'I']].forEach(([s, Y]) => {
  if (X === Y) return; const yes = HAL.indexOf(X) < HAL.indexOf(Y);
  ACT.push({ q: `${sub(x)} + ${s}(aq)`, m: X, ion: Y, yes, c: '1A', why: `Halogens: F₂ > Cl₂ > Br₂ > I₂. ` + (yes ? `${X}₂ is more active, so it pushes out ${Y}⁻: it reacts.` : `${X}₂ is less active than ${Y}₂, so no reaction.`) });
}));

/* ---------- solubility (green sheet, Reaction Rumble's SOL list) ---------- */
/* sulfite (SO₃²⁻) follows the carbonate line, not the sulfate rule: the shared list files CaSO₃ under 'so4', so fix the reason here */
const SOL = D.SOL.split('|').map(x => { const [f, s, r] = x.split(','); return { f, sol: s === '1', r: (r === 'so4' && /SO3/.test(f) && !/SO4/.test(f)) ? 'co3' : r }; });
const noDot = t => t.replace(/\.$/, '');   /* a rule quoted inside ( ) needs no period of its own */
const SOLWHY = { g1: 'AANA: alkali metals and ammonium are always soluble.', no3: 'AANA: nitrate and acetate (and ClO₃⁻, ClO₄⁻) are always soluble.', hal: 'Cl⁻, Br⁻, I⁻ are soluble, except with Hg₂²⁺, Ag⁺, Pb²⁺ (“the H.A.P. with the heavy halides”).', so4: 'Sulfate is soluble, except with Ca²⁺, Sr²⁺, Ba²⁺, Pb²⁺, Ag⁺ (“sulfate stays home to watch CBS and PBS”).', co3: 'Carbonate, phosphate, sulfite, chromate and oxalate are solids unless paired with Group 1 or NH₄⁺.', oh: 'Hydroxides are solids unless paired with Group 1 or NH₄⁺ (Ca, Sr, Ba only slightly).', s: 'Oxides and sulfides are solids except with Group 1, NH₄⁺, Ca²⁺, Sr²⁺, Ba²⁺ (“take Ca.B.S. to the party”).', f: 'F⁻ is soluble, except with Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺, Pb²⁺.' };
/* green sheet for any formula: Reaction Rumble's greenSol() rules, returning the rule key too (tools/check.js compares it with greenSol itself) */
function solInfo(f) {
  const G1 = ['Li', 'Na', 'K', 'Rb', 'Cs', 'NH4'], cm = f.match(/^(NH4|Hg2|\(NH4\)|[A-Z][a-z]?)/); if (!cm) return null;
  const c = cm[1].replace(/[()]/g, ''); if (c === 'H') return null;
  const rest = f.slice(cm[1].length).replace(/^\d+/, '').replace(/^\(/, '');
  const AN = ['C2H3O2', 'CH3COO', 'HCO3', 'HSO4', 'Cr2O7', 'ClO4', 'ClO3', 'ClO2', 'ClO', 'NO3', 'NO2', 'SO4', 'SO3', 'CO3', 'PO4', 'CrO4', 'C2O4', 'OH', 'Cl', 'Br', 'I', 'F', 'O', 'S'];
  const a = AN.find(x => rest.startsWith(x)); if (!a) return null;
  if (G1.includes(c)) return (c === 'Li' && ['CO3', 'PO4', 'F'].includes(a)) ? null : { sol: true, r: 'g1' };
  if (['ClO4', 'ClO3', 'NO3', 'NO2', 'C2H3O2', 'CH3COO', 'HCO3', 'HSO4'].includes(a)) return { sol: true, r: 'no3' };
  if (['Cl', 'Br', 'I'].includes(a)) return { sol: !['Ag', 'Hg2', 'Pb'].includes(c), r: 'hal' };
  if (a === 'F') return { sol: !['Mg', 'Ca', 'Sr', 'Ba', 'Pb'].includes(c), r: 'f' };
  if (a === 'SO4') return { sol: !['Ca', 'Sr', 'Ba', 'Ag', 'Pb'].includes(c), r: 'so4' };
  if (['SO3', 'CO3', 'PO4', 'CrO4', 'C2O4', 'Cr2O7'].includes(a)) return a === 'Cr2O7' ? null : { sol: false, r: 'co3' };
  if (['O', 'S'].includes(a)) return { sol: ['Ca', 'Sr', 'Ba'].includes(c), r: 's' };
  if (a === 'OH') return ['Ca', 'Sr', 'Ba'].includes(c) ? null : { sol: false, r: 'oh' };
  return null;
}
const solOf = f => { const x = SOL.find(y => y.f === f); if (x) return x; const g = solInfo(f); return g ? { f, sol: g.sol, r: g.r } : null; };

/* ---------- net ionic (precipitation reactions from Reaction Rumble) ---------- */
const IONS = Object.fromEntries(D.IONRAW.split('|').map(x => { const [k, v] = x.split(':'); return [k, v.split(',').map(t => { const [ion, n] = t.split('*'); return { ion, n: +(n || 1) }; })]; }));
const chargeOf = ion => { const c = ion.split('^')[1] || ''; const n = parseInt(c, 10) || 1; return c.endsWith('-') ? -n : n; };
const NET = [];
RX.forEach(rx => {
  if (rx.t !== 'dd' || rx.cat === 'Neutralization' || rx.cat === 'Gas evolution' || rx.r.length !== 2 || rx.p.length !== 2) return;
  if (!rx.r.every(f => IONS[f] && solOf(f) && solOf(f).sol)) return;
  const ps = rx.p.map(solOf); if (ps.some(x => !x)) return;
  const solid = ps.filter(x => !x.sol); if (solid.length !== 1 || !IONS[solid[0].f]) return;
  const si = rx.p.indexOf(solid[0].f), other = rx.p[1 - si]; if (!IONS[other]) return;
  NET.push({ rx, solid: solid[0].f, rule: solid[0].r, other, otherRule: solOf(other).r, si });
});
function netEq(it) {
  const ions = IONS[it.solid], k = ions.map(x => x.n).reduce(gcd);
  return ions.map(x => coefTxt(x.n / k, ionTxt(x.ion)) + '(aq)').join(' + ') + ' → ' + (k > 1 ? k + ' ' : '') + sub(it.solid) + '(s)';
}
/* simple form of the net ionic: solid coefficient 1 (an ionic solid's ions are already in its lowest ratio) */
function netRight(it) { const ions = IONS[it.solid]; return ions.map(x => coefTxt(x.n, ionTxt(x.ion)) + '(aq)').join(' + ') + ' → ' + sub(it.solid) + '(s)'; }
function completeIonic(it) {
  const rx = it.rx, c = rx.coef, side = (list, off) => list.map((f, i) => {
    const cf = c[off + i];
    if (f === it.solid) return coefTxt(cf, sub(f)) + '(s)';
    return IONS[f].map(x => coefTxt(x.n * cf, ionTxt(x.ion)) + '(aq)').join(' + ');
  }).join(' + ');
  return side(rx.r, 0) + ' → ' + side(rx.p, rx.r.length);
}
const molecular = it => it.rx.r.map((f, i) => coefTxt(it.rx.coef[i], sub(f)) + '(aq)').join(' + ') + ' → ' + it.rx.p.map((f, i) => coefTxt(it.rx.coef[2 + i], sub(f)) + (f === it.solid ? '(s)' : '(aq)')).join(' + ');
function netChoices(it) {
  const spect = IONS[it.other].map(x => ionTxt(x.ion)).join(' and ');
  return {
    right: { t: netRight(it), why: `${sub(it.solid)} is the solid (${noDot(SOLWHY[it.rule])}). Only its ions are left after you cancel the spectators, ${spect}.` },
    wrong: [
      { k: 'complete', t: completeIonic(it), why: `That is the complete ionic equation. ${spect} appear on both sides: they are spectators, so cancel them.` },
      { k: 'molecular', t: molecular(it), why: 'That is the molecular equation. In a net ionic equation, split the soluble (aq) compounds into ions and cancel the spectators.' },
      { k: 'wrongsolid', t: IONS[it.other].map(x => coefTxt(x.n, ionTxt(x.ion)) + '(aq)').join(' + ') + ' → ' + sub(it.other) + '(s)', why: `${sub(it.other)} is soluble (${noDot(SOLWHY[it.otherRule])}), so its ions stay in solution: they are the spectators.` },
      { k: 'nr', t: 'No reaction', why: `${sub(it.solid)} is insoluble (${noDot(SOLWHY[it.rule])}), so a solid forms: there is a reaction.` }
    ]
  };
}

/* ---------- random helpers (a seed lets tools/check.js repeat a run) ---------- */
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const pick = (a, R) => a[Math.floor(R() * a.length)];
const shuffle = (a, R) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- balance pools ---------- */
const POOLS = {
  easy: rx => rx.max <= 3 && rx.n <= 4 && rx.t !== 'cb',
  poly: rx => rx.max <= 6 && rx.n <= 4 && POLY.slice(0, 11).some(u => rx.r.some(f => unitsIn(f, u)) && rx.p.some(f => unitsIn(f, u))),
  burn: rx => rx.t === 'cb' && rx.max <= 9,
  mid: rx => rx.max <= 6 && rx.n <= 5,
  hard: rx => rx.max >= 4 && rx.n <= 5,
  any: rx => rx.max <= 9 && rx.n <= 5
};
/* CHEM 3A keeps coefficients to 8 or less; CHEM 1A gets the big combustions (up to 25 O₂) in the hard pool */
const balPool = (name, course) => RX.filter(rx => rx.max > 1 && POOLS[name](rx) && !(course === '3A' && rx.max > 8)); /* all-1 equations are already balanced: not a gate */

/* ---------- gate makers: every gate is {kind, topic, method, video, ...} ---------- */
const METHOD = { bal: 'rxn.balance', type: 'rxn.predict', prod: 'rxn.predict', act: 'redox.activity', sol: 'rxn.solubility', net: 'rxn.netIonic' };
const TOPIC = { bal: 'Balancing equations', type: 'Reaction types', prod: 'Predicting products', act: 'Activity series', sol: 'Solubility', net: 'Net ionic equations' };
const VIDEO = { bal: 'balance', type: 'types', prod: 'predict', act: 'redox', sol: 'solubility', net: 'netionic' };
const GATE_NAME = { bal: '⚖️ Balance gate', type: '🔀 Type gate', prod: '🧪 Product gate', act: '🪜 Activity gate', sol: '💧 Solubility gate', net: '🧩 Net ionic gate' };
function base(kind) { return { kind, topic: TOPIC[kind], method: METHOD[kind], video: VIDEO[kind], name: GATE_NAME[kind] }; }

function makeBal(R, opt) {
  const pool = balPool(opt.pool || 'any', opt.course); const rx = opt.item || pick(pool.length ? pool : balPool('any', opt.course), R);
  return Object.assign(base('bal'), { rx, prompt: 'Balance it before the gate.', hint: rx.hint, why: 'Balanced: ' + eqTxt(rx, rx.coef) });
}
/* a choice gate has lanes: [{t, short, ok, why}] (2 or 3), plus prompt, q (the equation or compound), hint, why */
function lanesFrom(right, wrongs, R, n) { const w = shuffle(wrongs, R).slice(0, n - 1); return shuffle([Object.assign({ ok: true }, right)].concat(w.map(x => Object.assign({ ok: false }, x))), R); }
function makeType(R, opt) {
  const pool = RX.filter(rx => !opt.types || opt.types.includes(rx.t));
  if (!opt.item && !opt.noFlip && (opt.flip || R() < 0.3)) { /* flipped: name the type, pick the equation (about 1 type gate in 3) */
    const rx = pick(pool, R), others = shuffle(RX.filter(o => o.t !== rx.t && o.n <= 5 && !(rx.r.includes('O2') && o.t === 'cb') && !(rx.t === 'cb' && o.r.includes('O2'))), R)   /* no burning look-alikes: O₂ shows up only in the right answer or not at all */, dec = [];
    for (const o of others) { if (!dec.some(d => d.t === o.t)) dec.push(o); if (dec.length === 2) break; }
    const lanes = lanesFrom({ t: eqTxt(rx, rx.coef), why: 'Yes: ' + typeWhy(rx), type: rx.t }, dec.map(o => ({ t: eqTxt(o, o.coef), why: `Not this one. It is ${typeWhy(o)}`, type: o.t })), R, 3).map((l, i) => Object.assign(l, { short: 'ABC'[i] }));
    return Object.assign(base('type'), { rx, flip: true, q: `Which one is ${TNAME[rx.t].toLowerCase()}?`, prompt: "Match the type to its equation, then run into that lane.", lanes, hint: `Match the shape ${TRECIPE[rx.t]}: count reactants and products, and look for a free element or O₂.`, why: typeWhy(rx) });
  }
  const rx = opt.item || pick(pool, R);
  const wrongTypes = TYPES.filter(t => t !== rx.t && !(t === 'cb' && rx.r.includes('O2')));
  const lanes = lanesFrom({ t: TNAME[rx.t], short: TSHORT[rx.t], why: typeWhy(rx), type: rx.t }, wrongTypes.map(t => ({ t: TNAME[t], short: TSHORT[t], why: typeWhyNot(rx, t), type: t })), R, 3);
  return Object.assign(base('type'), { rx, q: eqTxt(rx, rx.coef), prompt: 'Which type is it? Run into that lane.', lanes, hint: 'Look at the shape: how many reactants, how many products, and is there a free element or O₂?', why: typeWhy(rx) });
}
function makeProd(R, opt) {
  const it = opt.item || pick(PROD.filter(p => !opt.types || opt.types.includes(p.t)), R);
  const lanes = lanesFrom({ t: it.right, short: it.right, why: `${it.full}` + (it.note ? ' ' + it.note : '') }, Object.entries(it.wrong).map(([t, why]) => ({ t, short: t, why })), R, 3);
  return Object.assign(base('prod'), { it, q: it.eq, prompt: 'What goes in the ? box? Run into that lane.', lanes,
    hint: { comb: 'Combination: label the charges, then swap-drop. Free elements that are diatomic stay diatomic.', dec: 'Decomposition: count what is left over. Free oxygen, hydrogen, nitrogen and the halogens are diatomic.', sd: 'Single displacement: the free element trades places with its look-alike in the compound.', dd: 'Double displacement: swap partners, then swap-drop the charges. H₂CO₃ breaks into H₂O + CO₂; NH₄OH into H₂O + NH₃.', cb: 'Combustion: a carbon fuel always makes CO₂ and H₂O. Count the atoms.' }[it.t],
    why: it.full + (it.note ? ' ' + it.note : '') });
}
function makeAct(R, opt) {
  const it = opt.item || pick(ACT.filter(a => opt.course === '1A' || a.c === '3A'), R);
  const lanes = [{ t: 'Reacts', short: 'Reacts ✓', ok: it.yes, why: it.why }, { t: 'No reaction', short: 'No reaction ✗', ok: !it.yes, why: it.why }];
  return Object.assign(base('act'), { it, q: it.q + ' → ?', prompt: 'Does it react? Run into that lane.', lanes, hint: it.ion === 'H2O' ? 'Only the very active metals at the top of the series (Li, K, Ca, Na) react with cold water.' : HAL.includes(it.m) ? 'Halogens: F₂ > Cl₂ > Br₂ > I₂. A more active halogen pushes out a less active one.' : 'Find both on the activity series. The free metal reacts only if it is higher than the ion it would push out.', why: it.why });
}
function makeSol(R, opt) {
  const it = opt.item || pick(SOL, R);
  const lanes = [{ t: 'Dissolves (aq)', short: 'Dissolves (aq)', ok: it.sol, why: SOLWHY[it.r] }, { t: 'Precipitate (s)', short: 'Solid (s)', ok: !it.sol, why: SOLWHY[it.r] }];
  return Object.assign(base('sol'), { it, q: sub(it.f) + ' in water', prompt: 'Soluble or a solid? Run into that lane.', lanes, hint: 'Check the green sheet. Start with AANA: alkali metals, ammonium, nitrate, acetate are always soluble.', why: `${sub(it.f)}: <b>${it.sol ? 'soluble (aq)' : 'insoluble, a precipitate (s)'}</b>. ${SOLWHY[it.r]}` });
}
function makeNet(R, opt) {
  const it = opt.item || pick(NET, R), ch = netChoices(it);
  const lanes = lanesFrom({ t: ch.right.t, short: '', why: ch.right.why }, ch.wrong, R, 3).map((l, i) => Object.assign(l, { short: 'ABC'[i] }));
  return Object.assign(base('net'), { it, q: molecular(it), prompt: 'Pick the net ionic equation. Run into its lane.', lanes, hint: 'Split the (aq) compounds into ions, keep the solid together, then cancel the ions that appear on both sides.', why: ch.right.why });
}
const MAKERS = { bal: makeBal, type: makeType, prod: makeProd, act: makeAct, sol: makeSol, net: makeNet };
function makeGate(kind, R, opt) { return MAKERS[kind](R, opt || {}); }


/* ---------- ⚛️ Atom gates: conservation of mass you run through ----------
   A sign shows a target like 2 H₂O. Grab exactly the atoms it takes (4 H, 2 O) from the lanes before the wall.
   Too few: knocked off. Extras: through, but Fizz is heavy (atoms can't vanish). */
const BUILD = ['H2O', 'CO2', 'NH3', 'CH4', 'NaCl', 'HCl', 'O2', 'H2', 'N2', 'MgO', 'CaO', 'KBr', 'H2O2', 'SO2', 'NO2', 'CH2O', 'C2H6', 'H2S', 'LiF', 'Al2O3', 'Fe2O3', 'CaCl2', 'NaOH', 'HNO3', 'C3H8'];
const DECOY = ['H', 'O', 'C', 'N', 'Cl', 'Na', 'S'];
function makeAtoms(R, opt) {
  let f, n, need, tot;
  for (let t = 0; t < 60; t++) {
    f = pick(BUILD, R); n = 1 + Math.floor(R() * 3); const a = atoms(f); need = {}; tot = 0;
    for (const [e, k] of Object.entries(a)) { need[e] = k * n; tot += k * n; }
    if (tot >= 3 && tot <= 10 && Object.values(need).every(v => v <= 6)) break;
  }
  const label = (n > 1 ? n + ' ' : '') + sub(f), els = Object.keys(need);
  const list = els.map(e => `${need[e]} ${e}`).join(' and ');
  const each = els.map(e => `${n > 1 ? n + ' × ' : ''}${atoms(f)[e]} ${e}`).join(', ');
  const decoy = pick(DECOY.filter(e => !els.includes(e)), R);
  return Object.assign(base('atoms'), { f, n, need, label, decoy, q: label,
    prompt: `Build <b>${label}</b>: grab exactly <b>${list}</b>, then run through the wall.`,
    hint: `The big number counts whole molecules: ${label} is ${each} atoms. Subscripts count atoms inside one molecule.`,
    why: `${label} = ${list}. Mass is conserved: the atoms you bring are the atoms you get.` });
}
MAKERS.atoms = makeAtoms; METHOD.atoms = 'rxn.balance'; TOPIC.atoms = 'Balancing equations'; VIDEO.atoms = 'balance'; GATE_NAME.atoms = '⚛️ Atom gate';

/* ---------- 👑 Boss wall: one precipitation reaction in 3 steps: balance → which product is the solid → net ionic ---------- */
function bossChain(R, opt) {
  opt = opt || {}; const pool = NET.filter(it => it.rx.max > 1 && it.rx.max <= (opt.course === '3A' ? 8 : 9)); const it = pick(pool.length ? pool : NET, R);
  const g1 = makeBal(R, Object.assign({}, opt, { item: it.rx }));
  const eq = eqTxt(it.rx, it.rx.coef);
  const lanes = shuffle([{ t: sub(it.solid), short: sub(it.solid), ok: true, why: `${sub(it.solid)} is the solid. ${SOLWHY[it.rule]}` },
    { t: sub(it.other), short: sub(it.other), ok: false, why: `${sub(it.other)} stays dissolved. ${SOLWHY[it.otherRule]}` }], R);
  const g2 = Object.assign(base('sol'), { it: { f: it.solid, sol: false, r: it.rule }, q: eq, prompt: 'Which product is the precipitate (s)? Run into its lane.', lanes,
    hint: 'Check each product on the green sheet. Start with AANA: alkali metals, ammonium, nitrate, acetate are always soluble.', why: `${sub(it.solid)} is the precipitate. ${SOLWHY[it.rule]}` });
  const g3 = makeNet(R, Object.assign({}, opt, { item: it }));
  [g1, g2, g3].forEach((g, i) => { g.boss = i + 1; g.name = `👑 Boss ${i + 1}/3 · ${['Balance', 'Solid', 'Net ionic'][i]}`; });
  return [g1, g2, g3];
}

/* ---------- Runner School (Learn): one gate kind per lesson; the runner stops at every gate ---------- */
const LEARN = [
  { id: 'count', t: 'Count the atoms', kinds: { bal: 1 }, pool: 'easy', n: 4, coach: 'A balanced equation has the <b>same number of each atom</b> on both sides. Tap a box, then a number. The atom counter turns green when an element matches. Change <b>coefficients only</b>, never the small subscripts.' },
  { id: 'poly', t: 'Polyatomic ions as units', kinds: { bal: 1 }, pool: 'poly', n: 4, coach: 'If the same polyatomic ion (SO₄, NO₃, PO₄, OH…) is on <b>both sides</b>, balance it as <b>one unit</b>. Count SO₄ pieces, not S and O atoms.' },
  { id: 'burn', t: 'Combustion: O₂ last', kinds: { bal: 1 }, pool: 'burn', n: 4, coach: 'Combustion: fuel + O₂ → CO₂ + H₂O. Balance <b>C</b> first, then <b>H</b>, and leave <b>O₂ for dead last</b>. If O₂ needs a half, double every coefficient.' },
  { id: 'types', t: 'Name the type', kinds: { type: 1 }, n: 5, coach: 'Five types: <b>combination</b> A + B → AB, <b>decomposition</b> AB → A + B, <b>single displacement</b> A + BC → AC + B, <b>double displacement</b> AB + CD → AD + CB, <b>combustion</b> fuel + O₂ → CO₂ + H₂O. Swipe or tap to the right lane.' },
  { id: 'predict', t: 'Predict the product', kinds: { prod: 1 }, n: 5, coach: 'Fill the <b>?</b>. Label the ion charges before you swap-drop. Free elements that are diatomic stay diatomic (H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂).' },
  { id: 'act', t: 'Does it react?', kinds: { act: 1 }, n: 5, coach: 'A free metal reacts only if it is <b>higher</b> on the activity series than the ion it would push out. Lower: <b>no reaction</b>.' },
  { id: 'sol', t: 'Precipitate or not?', kinds: { sol: 1 }, n: 5, coach: 'Use the green sheet. <b>AANA</b> (alkali metals, ammonium, nitrate, acetate) is always soluble. Not on the soluble list? It’s a solid.' },
  { id: 'net', t: 'Net ionic equations', kinds: { net: 1 }, n: 4, coach: 'Split every (aq) compound into ions, keep the solid together, then <b>cancel the spectators</b> (ions that are the same on both sides). What’s left is the net ionic equation.' }
];

/* ---------- Run Levels (Practice): goals, 3 hearts, 3 stars ---------- */
/* n = gates to clear; spd = speed factor; spill = puddles to dodge; pool = balance pool; types = which reaction types the type/product gates use */
const RUN = [
  { id: 'sprint', t: 'Bench Sprint', kinds: { bal: 1 }, pool: 'easy', n: 5, spd: 1 },
  { id: 'tunnel', t: 'Type Tunnel', kinds: { type: 1 }, n: 7, spd: 1 },
  { id: 'mixup', t: 'Mix-Up Lane', kinds: { bal: 1, type: 1, atoms: 1 }, pool: 'easy', n: 7, spd: 1.05 },
  { id: 'poly', t: 'Polyatomic Path', kinds: { bal: 1 }, pool: 'poly', n: 5, spd: 1.05 },
  { id: 'fire', t: 'Fire Lane', kinds: { bal: 2, type: 1 }, pool: 'burn', types: ['cb', 'comb', 'dec'], n: 6, spd: 1.05 },
  { id: 'missing', t: 'Missing Piece', kinds: { prod: 1 }, n: 7, spd: 1.1 },
  { id: 'ladder', t: 'Activity Ladder', kinds: { act: 1 }, n: 8, spd: 1.1 },
  { id: 'swap', t: 'Swap Street', kinds: { prod: 1, type: 1 }, types: ['sd', 'dd'], n: 8, spd: 1.1, spill: 1 },
  { id: 'crystal', t: 'Crystal Crossing', kinds: { sol: 1 }, n: 8, spd: 1.15, spill: 1 },
  { id: 'spill', t: 'Spill Zone', kinds: { bal: 1, act: 1, atoms: 1 }, pool: 'mid', n: 7, spd: 1.15, spill: 2 },
  { id: 'bridge', t: 'Net Ionic Bridge', kinds: { net: 2, sol: 1 }, n: 7, spd: 1.1 },
  { id: 'practical', t: 'Lab Practical Run', kinds: { bal: 1, type: 1, prod: 1, act: 1, sol: 1, atoms: 1 }, pool: 'mid', n: 10, spd: 1.2, spill: 1 },
  { id: 'big', t: 'Big Coefficients', kinds: { bal: 1 }, pool: 'hard', n: 5, spd: 1.1 },
  { id: 'speed', t: 'Speed Bench', kinds: { type: 2, act: 1, sol: 1, prod: 1 }, n: 12, spd: 1.4, spill: 2 },
  { id: 'final', t: 'Final Dash', kinds: { bal: 1, type: 1, prod: 1, act: 1, sol: 1, net: 1, atoms: 1 }, pool: 'any', n: 14, spd: 1.35, spill: 2 }
];
/* Endless Run (Test): every kind, speed rises */
const ENDLESS = { id: 'endless', t: 'Endless Run', kinds: { bal: 2, type: 2, prod: 2, act: 1, sol: 1, net: 1, atoms: 1 }, pool: 'mid', spd: 1.2, spill: 2 };
function nextKind(level, R, last) {
  const ks = Object.entries(level.kinds), tot = ks.reduce((t, [, w]) => t + w, 0);
  for (let tries = 0; tries < 4; tries++) { let x = R() * tot, k = ks[0][0]; for (const [kk, w] of ks) { x -= w; if (x < 0) { k = kk; break; } } if (k !== last || ks.length === 1) return k; }
  return ks[0][0];
}
/* stars: 3 = no crash, 2 = one, 1 = two (three crashes end the run) */
const starsFor = crashes => crashes === 0 ? 3 : crashes === 1 ? 2 : crashes === 2 ? 1 : 0;


/* ---------- 📝 Skill Check + 🔁 saved mistakes ----------
   keyOf(gate) names the question's item so a miss can be saved on the device and rebuilt later:
   fromKey() rebuilds the same question; likeGate() makes a new one of the same kind with the same trap */
const ITEMS = { bal: () => RX, type: () => RX, prod: () => PROD, act: () => ACT, sol: () => SOL, net: () => NET };
const ITEM = g => g.kind === 'bal' || g.kind === 'type' ? g.rx : g.it;
const rxKey = rx => rx.r.join('+') + '>' + rx.p.join('+');
const KEYOF = { bal: rxKey, type: rxKey, prod: it => 'p' + it.id, act: it => it.q, sol: it => it.f, net: it => molecular(it) };
const keyOf = g => g && KEYOF[g.kind] ? KEYOF[g.kind](ITEM(g)) : '';
const findItem = (kind, key) => ITEMS[kind] ? ITEMS[kind]().find(x => KEYOF[kind](x) === key) || null : null;
/* "the same trap": what a second question has to share with the one that was missed */
const LIKE = {
  bal: (a, b) => a.t === b.t && Math.abs(a.max - b.max) <= 2 && b.max > 1 && b.max <= 9,
  type: (a, b) => a.t === b.t, prod: (a, b) => a.t === b.t, act: (a, b) => a.yes === b.yes && (a.ion === 'H2O') === (b.ion === 'H2O'),
  sol: (a, b) => a.r === b.r || a.sol === b.sol, net: () => true };
const fitsCourse = (kind, x, course) => kind === 'bal' ? !(course === '3A' && x.max > 8) : kind === 'act' ? course === '1A' || x.c === '3A' : true;
function fromKey(kind, key, R, opt) { const item = findItem(kind, key); return item ? makeGate(kind, R, Object.assign({}, opt, { item })) : null; }
function likeGate(kind, key, R, opt) {
  opt = opt || {}; const a = findItem(kind, key); if (!a) return null;
  let pool = ITEMS[kind]().filter(b => KEYOF[kind](b) !== key && fitsCourse(kind, b, opt.course) && LIKE[kind](a, b));
  if (!pool.length) pool = ITEMS[kind]().filter(b => KEYOF[kind](b) !== key && fitsCourse(kind, b, opt.course) && (kind !== 'bal' || b.max > 1));
  return pool.length ? makeGate(kind, R, Object.assign({}, opt, { item: pick(pool, R) })) : null;
}
/* 10 test-style questions in test order: 3 balance (simple, polyatomic, combustion), 2 type, 2 product, activity, solubility, net ionic */
const SKILL_SET = [['bal', 'easy'], ['bal', 'poly'], ['bal', 'burn'], ['type'], ['type'], ['prod'], ['prod'], ['act'], ['sol'], ['net']];
function skillSet(course, R) {
  const out = [], seen = new Set();
  for (const [kind, pool] of SKILL_SET) {
    let g = null; for (let t = 0; t < 40; t++) { g = makeGate(kind, R, { course, pool }); if (!seen.has(keyOf(g))) break; }
    seen.add(keyOf(g)); out.push(g);
  }
  return out;
}

root.RR = { D, atoms, solve, gcd, sub, ionTxt, RX, classify, eqTxt, countSides, gradeBal, unitsIn, POLY, TYPES, TNAME, TSHORT, TRECIPE, typeWhy, typeWhyNot,
  PROD, SERIES, ACT, SOL, SOLWHY, solOf, solInfo, IONS, chargeOf, NET, netRight, netEq, completeIonic, molecular, netChoices, rng, pick, shuffle, POOLS, balPool,
  makeGate, MAKERS, METHOD, TOPIC, VIDEO, GATE_NAME, LEARN, RUN, ENDLESS, nextKind, starsFor, isEl, DIATOMIC, makeAtoms, bossChain, BUILD,
  keyOf, findItem, fromKey, likeGate, skillSet, SKILL_SET };
if (typeof module !== 'undefined') module.exports = root.RR;
})(typeof window !== 'undefined' ? window : globalThis);
