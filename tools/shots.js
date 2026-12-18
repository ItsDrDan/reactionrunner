// Visual review sheet: renders the same key game moments on a fixed track and saves PNGs + one contact sheet.
// node tools/shots.js [outDir]      (default: reactionrunner/shots/, gitignored)
// Needs Playwright from github/node_modules (see the local-dev notes). Not a check: run it after a visual change
// and compare shots/sheet.png with the last one.
const path = require('path'), fs = require('fs'), http = require('http');
const ROOT = path.join(__dirname, '..');
const { chromium } = require(path.join(ROOT, '..', 'node_modules', 'playwright'));
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'shots'));
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

/* each scene runs in the page: seeded randomness, a fixed gate, then the track is stepped to the moment */
const SCENES = {
  'wall-coming': `pick('run',0);force('bal');adv(g=>g.at-S.dist<34);S.gate.c[0]=2;drawEq();`,
  'wall-locked': `pick('run',0);force('bal');const g=S.gate;g.c=g.rx.coef.slice();lockBal();adv(g=>g.at-S.dist<9,g);`,
  'slip-through': `pick('run',0);force('bal');const g=S.gate;g.c=g.rx.coef.slice();lockBal();adv(()=>!S.gate||S.gate.at-S.dist<.6,g,600);`,
  'atom-gate': `pick('run',2);ui.seenAtoms=1;force('atoms');adv(g=>g.at-S.dist<60);const b=S.build;S.flyers=[];Object.keys(b.need).forEach((e,i)=>b.have[e]=b.shown[e]=Math.max(0,b.need[e]-i-1));renderBuild();`,
  'lane-gate': `pick('run',1);force('type');adv(g=>g.at-S.dist<26);const g=S.gate;setLane(g.laneOf[g.lanes.findIndex(l=>l.ok)]);adv(g=>g.at-S.dist<14,g);`,
  'boss-wall': `pick('run',2);S.gates=S.level.n;startBoss();S.nextGateAt=S.dist;adv(()=>S.gate&&S.gate.boss===1&&S.gate.at-S.dist<30);`,
  'knocked-off': `pick('run',0);force('bal');adv(()=>S.phase==='crash',null,2000);for(let i=0;i<14;i++)tickFx(1/60);`,
  ...Object.fromEntries(['lab','fire','ice','spill','tunnel','bridge','neon'].map((z,i)=>[`zone-${z}`,`pick('endless',0);S.gates=${i*8};S.zoneNow='${z}';force('type');adv(g=>g.at-S.dist<70);`])),
  'obstacles': `pick('run',5);S.gate=null;S.obsSet=true;S.nextGateAt=1e9;S.nextAtom=1e9;S.nextSpill=1e9;S.objs=[];const d=S.dist;S.objs.push({k:'ob',t:'bench',z:d+6,lane:1},{k:'coin',z:d+4.5,lane:2,got:0},{k:'ob',t:'crates',z:d+16,lane:0},{k:'ob',t:'crates',z:d+16,lane:2},{k:'coin',z:d+16,lane:1,got:0},{k:'ob',t:'hood',z:d+28,lane:1,all:1},{k:'ob',t:'drain',z:d+40,lane:0},{k:'ob',t:'cart',z:d+52,lane:2,v:0});S.jy=.75;`,
  'power-ups': `pick('endless',0);S.bank=30;force('type');usePup('cat');usePup('gog');usePup('mag');adv(g=>g.at-S.dist<40);`
};
const PRE = `
 window.requestAnimationFrame=()=>0;   /* stop the game loop: the scene is stepped by hand and frozen for the shot */
 (function(){let s=12345;Math.random=()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}})();
 window.pick=(m,lv)=>{ovHide();S.mode=m;pickLevel(lv);ovHide();startRun(false);S.bob=1.3};
 window.force=k=>{S.level=Object.assign({},S.level,{kinds:{[k]:1}});S.lastKind='';S.gate=null;S.obsSet=true;S.dist=S.nextGateAt;step(1/60);if(!$('ov').classList.contains('hidden')){ovHide();S.paused=false}};
 window.adv=(until,g,max)=>{for(let i=0;i<(max||4000);i++){if(S.phase!=='run')break;step(1/60);tickFx(1/60);const G=g||S.gate;if(G&&until(G))break;if(!G&&!g&&until(null))break}tickFx(1/60);frame();tickFx(.2);frame()};
`;

(async () => {
  await new Promise(r => server.listen(0, r)); const port = server.address().port;
  const browser = await chromium.launch(); const files = [];
  for (const [w, h] of [[1100, 900], [375, 812]]) {
    for (const [name, code] of Object.entries(SCENES)) {
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await page.goto(`http://127.0.0.1:${port}/index.html?mute=1&notour=1`); await page.waitForTimeout(500);
      await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
      await page.reload(); await page.waitForTimeout(600);
      await page.evaluate(() => { if (!window.spr) return; WORLD_ART.forEach(spr); ZONE_LOOP.forEach(z => spr('bg-zone-' + z)); return Promise.all(Object.values(SPR).map(i => i.decode().catch(() => 0))); });   /* v1.10 painted art: ready before the shot */
      const err = await page.evaluate(PRE + `try{${code};frame();'';}catch(e){e.message}`);
      if (err) console.log(`  ✗ ${name} @${w}: ${err}`);
      await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}.ddtour-pop,.ddtour-mask,#toast{display:none!important}' });
      await page.waitForTimeout(250); const f = path.join(OUT, `${name}-${w}.png`); await page.locator('#stage').screenshot({ path: f }); files.push([name, w, f]); await page.close();
    }
  }
  /* contact sheet: desktop row on top, phone row below */
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
  const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const row = w => files.filter(x => x[1] === w).map(([n, , f]) => `<figure><img src="${img(f)}"><figcaption>${n}</figcaption></figure>`).join('');
  await page.setContent(`<style>body{margin:8px;font:600 13px system-ui;background:#f4f6f8}.r{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin-bottom:10px}figure{margin:0}img{width:100%;border-radius:8px;display:block}</style><div class="r">${row(1100)}</div><div class="r">${row(375)}</div>`);
  await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'sheet.png'), fullPage: true });
  await browser.close(); server.close();
  console.log(`${files.length} shots + sheet.png in ${OUT}`);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
