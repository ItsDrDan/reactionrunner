// Builds vet.html: Dr. Dan's Study Hub vetting checklist. One deep link per mode, lesson, level and gate type,
// a tick box beside each (ticks + notes saved in this browser only). Same layout as buffertower/vet.html.
// Run after adding a mode, lesson, level or gate kind:  ~/.local/node/bin/node tools/make-vet.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.RR_EXTRA = require(path.join(root, 'extra.js'));
const RR = require(path.join(root, 'core.js'));
const KN = { bal: 'balance', type: 'type', prod: 'product', act: 'activity', sol: 'solubility', net: 'net ionic', atoms: 'atom pickup' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let k = 0;
const item = (q, label, note) => `<li><label><input type="checkbox" data-k="${++k}"><span><a href="./?mute=1&amp;${q.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${label}</a>${note ? `<small>${note}</small>` : ''}</span></label></li>`;
const sec = (h, items) => `<section><h2>${h}</h2><ol>${items.join('')}</ol></section>`;
const obs = i => i === 0 ? 'no obstacles' : i <= 2 ? 'light obstacles' : i <= 7 ? 'more obstacles' : 'most obstacles';
const S = [
  sec('Modes (CHEM 3A)', [
    item('course=3A&mode=learn', '🎓 Runner School', 'Stops at every gate; the coach explains each lesson.'),
    item('course=3A&mode=run', '🏁 Run Levels', '15 levels with 3 stars each. From Level 2, 🚧 obstacles fill the stretch between gates (swipe up = jump, down = slide); ⏱ coins add time.'),
    item('course=3A&mode=endless', '⏱️ Endless Run', 'Every gate kind; speed rises; zone banner every few gates; 👑 boss wall every 10 gates.'),
    item('course=3A&daily=1', '📅 Daily Run (starts at once)', 'Same gates for everyone today. Note: this counts as today’s Daily Run on this browser.'),
    item('course=3A&mode=check', '📝 Skill Check', '10 test-style questions, no timer. The Fix-it round appears here once there are saved mistakes.'),
    item('course=3A&mode=run&level=5&big=1', '⛶ Big screen (projector)', 'Open on the classroom projector: score row, power-ups and the question panel should read from the back.'),
  ]),
  sec('Modes (CHEM 1A)', [
    item('course=1A&mode=learn', '🎓 Runner School, CHEM 1A'),
    item('course=1A&mode=run', '🏁 Run Levels, CHEM 1A', 'Harder balancing pool.'),
    item('course=1A&mode=endless', '⏱️ Endless Run, CHEM 1A'),
    item('course=1A&mode=check', '📝 Skill Check, CHEM 1A'),
  ]),
  sec('Runner School lessons (CHEM 3A)', RR.LEARN.map((l, i) => item(`course=3A&mode=learn&level=${i + 1}`, `${i + 1}. ${esc(l.t)}`, `${l.n} gates · ${Object.keys(l.kinds).map(x => KN[x] || x).join(', ')}`))),
  sec('Run Levels (CHEM 3A; the link unlocks the level)', RR.RUN.map((l, i) => item(`course=3A&mode=run&level=${i + 1}`, `${i + 1}. ${esc(l.t)}`, `${l.n} gates · ${Object.keys(l.kinds).map(x => KN[x] || x).join(', ')} · ${obs(i)}${i >= 2 ? ' · boss wall at the end' : ''}`))),
  sec('Gate types (a short run of just that kind, no obstacles; “↻ Again” at the end)', [
    ['bal', '⚖️ Balance gate', 'Tap a formula for +1, hold for −1, or use the keypad; Lock it.'],
    ['type', '🔀 Type gate', 'Run into the lane with the right reaction type.'],
    ['flip', '🔀 Flipped type gate', 'Given a type, pick its equation (lanes A, B, C).'],
    ['prod', '🧩 Predict the product', ''],
    ['act', '🪜 Activity series (does it react?)', ''],
    ['sol', '💎 Solubility (precipitate or not?)', ''],
    ['net', '🌉 Net ionic equations', ''],
    ['atoms', '⚛️ Atom gate (build the molecule)', 'Grab exactly the atoms the sign needs; extras make Fizz heavy.'],
    ['boss', '👑 Boss wall', 'One reaction in 3 steps.'],
  ].map(([t, l, n]) => item(`course=3A&try=${t}`, l, n))),
  sec('Around the game', [
    item('course=3A&mode=run&level=1', '🧭 Tour', 'Tap 🧭 Tour at the top; every mode and control should be covered.'),
    item('course=3A&mode=run&level=1', '🧠 Reference + 🧭 Chemistry Journey panels', 'Below the game: mastery meters, skins, badges (4 still show emoji discs until their art is made).'),
    item('course=3A&mode=run&level=3', '⏳🥽🧲 Power-ups', 'Collect ⚛ atoms, then buy Catalyst (more time), Goggles (one free miss), Magnet (pulls atoms).'),
  ]),
];
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Reaction Runner! · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
textarea{width:100%;box-sizing:border-box;min-height:140px;font:inherit;border:2px solid #cfd8e2;border-radius:10px;padding:8px}
</style></head><body><main><h1>🏃 Reaction Runner! · vetting checklist</h1>
<p class="lead">Every mode, lesson, level and gate type, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab. About 15 minutes.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${S.join('\n')}
<section><h2>Notes</h2><textarea id="notes" placeholder="Anything to fix before it goes on the Study Hub…"></textarea></section>
<p class="lead">Built from the game’s lesson and level lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-reactionrunner-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
const bx=[...document.querySelectorAll('input[data-k]')],up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;save();up()}});
const nt=document.getElementById('notes');nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;save()};
document.getElementById('clr').onclick=()=>{const n=s.notes;s={notes:n};save();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`;
fs.writeFileSync(path.join(root, 'vet.html'), html);
console.log('vet.html:', k, 'links');
