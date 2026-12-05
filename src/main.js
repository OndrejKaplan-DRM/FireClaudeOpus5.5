// Vstup prohlížeče FireLab.
import { App } from './engine/app.js';
import { DIAG, dlog, dsync, hookConsole, recordLoss, recentLosses, copyDiag, diagPanel, diagText } from './engine/diag.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { texSet } from './assets/textures.js';
import { tris } from './assets/geo.js';
import { atlasToCanvas, atlasPreviewCanvas, bakeAtlas, bakeAtlasSingleDraw } from './fx/bake.js';
import { FUELS, EXPLOSIVES } from './physics/fuels.js';
import { WIND_CLASSES } from './physics/wind.js';
import { TIERS } from './engine/tiers.js';
import * as AUDIO from './audio/fireAudio.js';
import { UI } from './ui/ui.js';
import { SCENARIOS } from './scenarios/index.js';
import { ASSETS } from './assets/index.js';

const q = Object.fromEntries(new URLSearchParams(location.search));
// v artefaktu na claude.ai projde do stránky jen #jméno, ne ?parametry → diagnostika a šetrný režim i přes #diag, #safe, #safe-diag
{ const h = location.hash.slice(1).toLowerCase().split(/[-_,&+]/); if (h.includes('diag')) q.diag = '1'; if (h.includes('safe')) q.safe = '1'; }
DIAG.on = q.diag === '1';
hookConsole();
dlog(`start FireLab${DIAG.on ? ' (diagnostika)' : ''}${q.safe === '1' ? ' (šetrný režim)' : ''}; ztrát kontextu za 2 min: ${recentLosses()}`);
if (DIAG.on) diagPanel();
const canvas = document.querySelector('#view canvas');
const loaderEl = document.getElementById('loader');
const setLoader = (t) => { const l = loaderEl.querySelector('.lbl'); if (l) l.textContent = t; };

/**
 * Hlášení místo nekonečného načítání nebo bílé plochy. kind: 'start' (kontext nevznikl), 'lost' (ztracen za běhu),
 * 'repeat' (ztracen opakovaně). Vždy s protokolem a tlačítkem Kopírovat; šetrný režim nabízí, ale sám nic nenačítá.
 */
function fatal(kind, e) {
  const probe = (name) => { try { return !!document.createElement('canvas').getContext(name); } catch { return false; } };
  const gl2 = probe('webgl2'), gl1 = probe('webgl'), l = loaderEl;
  const head = kind === 'lost' ? 'Grafický kontext byl ztracen – obnovuji'
    : kind === 'repeat' ? 'Grafika opakovaně selhala'
      : kind === 'safe' ? 'Grafika obnovena v šetrném režimu'
      : 'FireLab se nespustil: prohlížeč nevydal grafický kontext (WebGL 2)';
  const why = kind === 'lost' ? 'Ovladač grafiky nebo prohlížeč kontext zrušil (zaseknutí nebo reset grafiky, nedostatek paměti, uspání). Až ho prohlížeč vrátí, FireLab pokračuje sám bez načítání stránky.'
    : kind === 'repeat' ? 'Kontext se ztratil podruhé během dvou minut. Stránku znovu nenačítám (to by mohlo grafiku shodit znovu). Až ho prohlížeč vrátí, přepnu na šetrný režim. Pošli mi prosím protokol.'
      : kind === 'safe' ? 'Kontext se ztratil podruhé během dvou minut, proto FireLab běží v šetrném režimu (T0, poloviční rozlišení, menší flipbooky). Vypnout ho jde v záložce Ovládání. Pošli mi prosím protokol.'
      : gl2 ? 'Zkušební kontext teď vytvořit jde – nejspíš šlo o přechodný stav. Zkus stránku načíst znovu.'
        : 'Prohlížeč WebGL pro tuto stránku právě odmítá. Nejčastěji ho zablokoval po opakované ztrátě kontextu, je otevřeno příliš mnoho karet s 3D obsahem, nebo je vypnutá hardwarová akcelerace.';
  if (e) dlog(`hlášení ${kind}: ${String(e?.cause?.message || e?.message || e).slice(0, 200)}`);
  l.classList.remove('gone'); l.classList.add('fatal');
  l.innerHTML = `<div class="box"><h3>${head}</h3><p>${why}</p>`
    + (kind === 'lost' || kind === 'safe' ? '' : `<ol><li>Zavři ostatní karty s FireLabem a jiným 3D obsahem.</li><li>Úplně ukonči prohlížeč (všechna okna) a spusť ho znovu.</li>`
      + `<li>V Chrome otevři <code>chrome://gpu</code>: řádek „WebGL“ má být „Hardware accelerated“.</li><li>Zkus jiný prohlížeč (Edge, Firefox).</li></ol>`)
    + `<p>${kind === 'safe' ? '<button data-a="go">Pokračovat</button> ' : '<button data-a="safe">Šetrný režim</button> '}<button data-a="reload">Načíst znovu</button> <button data-a="copy">Kopírovat protokol</button></p>`
    + `<pre>WebGL 2: ${gl2 ? 'ano' : 'NE'} · WebGL 1: ${gl1 ? 'ano' : 'NE'}\n${DIAG.lines.filter((x) => !/atlas: dávka/.test(x)).slice(-24).join('\n')}</pre></div>`;
  l.onclick = (ev) => {
    const act = ev.target?.dataset?.a;
    if (act === 'safe') { location.hash = 'safe-diag'; location.reload(); }
    if (act === 'reload') location.reload();
    if (act === 'copy') copyDiag(ev.target);
    if (act === 'go') { l.classList.remove('fatal'); l.classList.add('gone'); }
  };
}
let app;
try { app = new App(canvas, q); } catch (e) { fatal('start', e); throw e; }
// Ztráta kontextu za běhu: zastavit kreslení, říct to. Po obnovení pokračovat BEZ načítání stránky (dřív reload → riziko
// smyčky, když ztrátu způsobí sám start); obsah render targetů (atlas) se vybakuje znovu po buňkách. Druhá ztráta do 2 min
// → šetrný režim a hlášení s protokolem (D-057).
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  if (app.stopped) return; // vlastní řízený konec (App.quit), ne porucha
  const n = recordLoss();
  dlog(`KONTEXT ZTRACEN (${n}. za 2 min)${e.statusMessage ? ': ' + e.statusMessage : ''}; stupeň ${app.tier.name}, atlas ${app.fx.atlasJob?.done ? 'hotový' : 'rozpracovaný ' + Math.round((app.fx.atlasJob?.progress || 0) * 100) + ' %'}`);
  app._pausedBeforeLoss = app.paused; app.paused = true; app.contextLost = true;
  fatal(n >= 2 ? 'repeat' : 'lost');
});
canvas.addEventListener('webglcontextrestored', () => {
  const n = recentLosses();
  dlog(`kontext obnoven (ztrát za 2 min: ${n})`);
  if (n >= 2 && !app.safe) { app.setSafe(true); dlog('opakovaná ztráta → šetrný režim'); }
  app.onContextRestored();
  app.paused = !!app._pausedBeforeLoss;
  if (n < 2) { loaderEl.classList.remove('fatal'); loaderEl.classList.add('gone'); } else fatal('safe');
  app.onMessage(n >= 2 ? 'Grafika obnovena v šetrném režimu (opakovaná ztráta kontextu).' : 'Grafika obnovena, flipbooky se pečou znovu.');
});
app.onQuit = () => {
  loaderEl.classList.remove('gone', 'fatal'); loaderEl.classList.add('fatal');
  loaderEl.innerHTML = '<div class="box"><h3>FireLab ukončen</h3><p>Smyčka stojí, zvuk, scéna i grafický kontext jsou uvolněné.</p><p><button data-a="again">Spustit znovu</button></p></div>';
  loaderEl.onclick = (ev) => { if (ev.target?.dataset?.a === 'again') location.reload(); };
};
if (q.wind) app.setWind(+q.wind);
if (q.o2) app.setO2(+q.o2);
if (q.time) app.timeOverride = q.time;
for (const [k, v] of Object.entries(q)) if (k.startsWith('c.')) app.controlsVals[k.slice(2)] = v === 'true' ? true : v === 'false' ? false : Number.isNaN(+v) ? v : +v; // hodnoty ovladačů scénáře z odkazu
if (q.heat === '1') app.fx.heatOn = true;
if (q.asset) app.loadAsset(q.asset); else app.loadScenario(q.scn || 'campfire');
dsync('scénář načten');
const ui = q.ui === '0' ? null : new UI(app);
if (q.ui === '0') document.body.classList.add('noui');
app.resize();
if (q.t) { const t = +q.t; app.t = t; app.fx.scnTime = t; }

/**
 * Šetrný první snímek (D-057): atlas po buňkách s ukazatelem postupu (GPU nikdy nedostane jedno obří kreslení),
 * shadery scény přeložené na pozadí, teprve pak smyčka. Bez smyčky (testy) se atlas dopeče hned, pořád po buňkách.
 */
async function warmup() {
  const job = app.fx.atlasJob;
  if (q.noloop === '1') { app.fx.finishAtlas(); return; }
  const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  setLoader('překládám shader flipbooků…');
  await job.precompile();
  dsync('shader flipbooků přeložen');
  while (!job.done && !job.disposed && !app.contextLost) { setLoader(`peču flipbooky plamene a kouře… ${Math.round(job.progress * 100)} %`); await frame(); app.fx.pumpAtlas(); }
  dsync('flipbooky hotové');
  if (app.contextLost) return;
  setLoader('překládám shadery scény…');
  await app.compileScene();
  dsync('shadery scény přeložené');
}
warmup().catch((e) => dlog('chyba přípravy: ' + (e?.message || e))).then(() => {
  if (q.noloop !== '1') app.loop();
  ui?.refresh();
  if (!loaderEl.classList.contains('fatal')) loaderEl.classList.add('gone');
  dlog('připraveno');
  window.__fire.ready = true;
});

// testovací a integrační API
window.__fire = {
  app, ui, SCENARIOS, ASSETS, AUDIO,
  ff(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) app.step(dt); },
  renderOnce() { app.fx.finishAtlas(); app.updateExposure(); app.renderFrame(1 / 30); },
  settle(n = 30) { for (let i = 0; i < n; i++) { app.updateExposure(); app.pipeline.exposure = app.pipeline.targetExposure; } app.updateExposure(); app.step(1 / 240); },
  // s časovou akumulací objemů (T3+) víc kreslení stejného okamžiku (mění se jen chvění paprsku) → snímek bez zrna
  shot(n = app.pipeline.vol ? 10 : 1) { app.fx.finishAtlas(); app.updateExposure(); for (let i = 0; i < n; i++) app.renderFrame(i === n - 1 ? 1 / 30 : 0); return app.renderer.domElement.toDataURL('image/png'); },
  /** GLB modelu jako base64 (pro bake datasetu) */
  glb(id, lod) {
    const a = ASSETS.find((x) => x.id === id), obj = a.build({ lod, seed: 1 });
    return new Promise((res, rej) => new GLTFExporter().parse(obj, (b) => {
      const u8 = new Uint8Array(b); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      res({ b64: btoa(s), tris: tris(obj) });
    }, rej, { binary: true }));
  },
  trisOf(id, lod) { const a = ASSETS.find((x) => x.id === id); return tris(a.build({ lod, seed: 1 })); },
  textures() { const out = {}; for (const n of ['bark', 'woodEnd', 'woodPlank', 'rubber', 'metalRed', 'metalBlue', 'metalOlive', 'carPaint', 'steel', 'straw', 'plaster', 'brick', 'roof', 'needles', 'leaves', 'stone', 'tnt', 'acetylene']) { const t = texSet(n); out[n] = t.map.userData.canvas?.toDataURL('image/png'); if (t.normalMap) out[n + '_normal'] = t.normalMap.userData.canvas?.toDataURL('image/png'); } return out; },
  atlas() { const raw = atlasToCanvas(app.renderer, app.fx.atlasRT); return { raw: raw.toDataURL('image/png'), preview: atlasPreviewCanvas(raw).toDataURL('image/png'), meta: app.fx.atlasRT.texture.userData }; },
  db() { return { FUELS, EXPLOSIVES, WIND_CLASSES, TIERS }; },
  diag: () => diagText(), DIAG, fatal, ui, quit: () => app.quit(),
  bake: { bakeAtlas, bakeAtlasSingleDraw }, // diagnostika a testy (tools/diag-gpucost.mjs, test-nogl.mjs)
  ready: false,
};
