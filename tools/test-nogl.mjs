// Spuštění bez WebGL, ztráta kontextu při startu i za běhu, opakovaná ztráta, diagnostika a šetrný režim (D-048, D-057).
// Chyby u Ondřeje: 2026-11-28 21:11 kontext nevznikl (FireLab visel na „generuji…“); 23:26 a 2026-11-29 bílé plátno –
// obří bake atlasu jedním kreslením přesáhl na Intel HD 520 hlídač Windows (TDR), po obnovení kontextu chyběl atlas
// (žádné plameny), po další ztrátě bílá plocha. Stránka se nikdy nesmí sama načítat dokola.
import { createRequire } from 'node:module';
import path from 'node:path';
import { open, ROOT } from './harness.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'));
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'ok ' : 'ERR'} ${msg}`); };
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'];
const URL = 'file://' + path.join(ROOT, 'dist/index.html');

// obsah atlasu: průměr R plamenných buněk (sloupce 0–7) a kouřových (8–15) z malé mřížky vzorků
const ATLAS_PROBE = () => {
  const a = window.__fire.app, rt = a.fx.atlasRT, res = rt.width / 16, buf = new Uint8Array(4);
  let fl = 0, sm = 0;
  for (let cy = 0; cy < 8; cy += 3) for (let cx = 0; cx < 16; cx++) {
    a.renderer.readRenderTargetPixels(rt, cx * res + (res >> 1), cy * res + (res >> 2), 1, 1, buf);
    if (cx < 8) fl += buf[0]; else sm += buf[0];
  }
  return { fl: fl / 24, sm: sm / 24, res, done: a.fx.atlasJob.done, same: a.fx.bb.mat.uniforms.tAtlas.value === rt.texture };
};

async function openRaw(q) { // bez čekání na hotovou přípravu (ztráta uprostřed bake)
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ARGS });
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  let navs = 0; page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
  await page.goto(URL + '?' + q, { timeout: 180000 });
  return { browser, page, navs: () => navs };
}

{ // 1) WebGL úplně vypnuté
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--disable-3d-apis'] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await page.goto(URL, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const l = document.getElementById('loader'); return { fatal: l.classList.contains('fatal'), text: l.innerText.slice(0, 1200), btn: !!l.querySelector('button[data-a="copy"]'), over: document.documentElement.scrollWidth > innerWidth + 1 }; });
  check(r.fatal && /WebGL/.test(r.text) && /chrome:\/\/gpu/.test(r.text) && r.btn && !r.over && /start FireLab/.test(r.text), `bez WebGL: hlášení ${r.fatal ? 'zobrazeno' : 'CHYBÍ'}, protokol ${/start FireLab/.test(r.text) ? 'v hlášení' : 'CHYBÍ'}, Kopírovat ${r.btn ? 'ano' : 'ne'} — „${r.text.split('\n')[0]}“`);
  await page.screenshot({ path: '/tmp/nogl.png' });
  await browser.close();
}

{ // 2) ztráta kontextu UPROSTŘED startovního bake (jako TDR na HD 520) → obnovení bez načítání, atlas znovu
  const { browser, page, navs } = await openRaw('tier=0&scn=campfire&diag=1');
  await page.waitForFunction(() => window.__fire && window.__fire.app.fx.atlasJob.i > 4, null, { timeout: 180000 });
  const at = await page.evaluate(() => { const j = window.__fire.app.fx.atlasJob; window.__ext = window.__fire.app.renderer.getContext().getExtension('WEBGL_lose_context'); window.__ext.loseContext(); return j.i; });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => { const l = document.getElementById('loader'); return { fatal: l.classList.contains('fatal'), text: l.innerText.slice(0, 300), lost: window.__fire.app.contextLost }; });
  check(r.fatal && r.lost && /ztracen/i.test(r.text), `ztráta při startu (bake ${at}/128 buněk): hlášení ${r.fatal ? 'zobrazeno' : 'CHYBÍ'}, kreslení ${r.lost ? 'zastaveno' : 'BĚŽÍ'} — „${r.text.split('\n')[0]}“`);
  await page.evaluate(() => window.__ext.restoreContext());
  await page.waitForFunction(() => window.__fire.ready && window.__fire.app.fx.atlasJob.done && !window.__fire.app.contextLost, null, { timeout: 240000 }).catch(() => null);
  await page.waitForTimeout(500);
  const b = await page.evaluate(ATLAS_PROBE);
  const st = await page.evaluate(() => ({ calls: window.__fire.app.renderer.info.render.calls, loader: document.getElementById('loader').className, safe: window.__fire.app.safe, log: window.__fire.DIAG.lines.filter((l) => /KONTEXT|obnoven|atlas 128px hotov/.test(l)) }));
  check(navs() === 1 && b.done && b.same && b.fl > 5 && b.sm > 5 && st.calls > 0 && /gone/.test(st.loader) && !st.safe,
    `po obnovení: načtení stránky ${navs() - 1}×, atlas ${b.done ? 'znovu hotový' : 'CHYBÍ'} (plamen R ${b.fl.toFixed(0)}, kouř R ${b.sm.toFixed(0)}), kreslení ${st.calls} volání, šetrný režim ${st.safe ? 'ANO' : 'ne'}`);
  console.log('    protokol: ' + st.log.join(' | '));

  // 3) druhá ztráta do 2 min → hlášení „opakovaně“, po obnovení šetrný režim, stále žádné načítání
  await page.evaluate(() => window.__ext.loseContext());
  await page.waitForTimeout(600);
  const r2 = await page.evaluate(() => document.getElementById('loader').innerText.slice(0, 200));
  await page.evaluate(() => window.__ext.restoreContext());
  await page.waitForFunction(() => window.__fire.app.fx.atlasJob.done && !window.__fire.app.contextLost, null, { timeout: 240000 }).catch(() => null);
  await page.waitForTimeout(500);
  const b2 = await page.evaluate(ATLAS_PROBE);
  const s2 = await page.evaluate(() => ({ safe: window.__fire.app.safe, tier: window.__fire.app.tier.name, txt: document.getElementById('loader').innerText.slice(0, 120) }));
  await page.click('#loader button[data-a="go"]').catch(() => null);
  const gone = await page.evaluate(() => document.getElementById('loader').classList.contains('gone'));
  check(/opakovan/i.test(r2) && /šetrném/.test(s2.txt) && gone && s2.safe && b2.res === 64 && b2.done && b2.fl > 5 && navs() === 1,
    `druhá ztráta: hlášení ${/opakovan/i.test(r2) ? '„opakovaně“' : 'ŠPATNÉ'}, po obnovení ${s2.tier} (Pokračovat ${gone ? 'zavře hlášení' : 'NEFUNGUJE'}), atlas ${b2.res}px ${b2.done ? 'hotový' : 'CHYBÍ'}, načtení stránky ${navs() - 1}×`);
  const pan = await page.evaluate(() => { const d = document.getElementById('diag'); return d ? d.innerText : ''; });
  check(/KONTEXT ZTRACEN/.test(pan) && /Kopírovat/.test(pan), `diagnostický panel (?diag=1): ${pan ? 'je' : 'CHYBÍ'}, ztráty ${/KONTEXT ZTRACEN/.test(pan) ? 'zapsané' : 'NEZAPSANÉ'}`);
  await page.screenshot({ path: '/tmp/nogl_restore.png' });
  await browser.close();
}

{ // 4) šetrný režim a diagnostika z adresy přes #jméno (artefakt na claude.ai pustí do stránky jen hash, ne ?parametry)
  const { browser, page, errs } = await open({ q: 'scn=campfire#safe-diag', vp: { width: 1100, height: 700 }, loop: true });
  await page.waitForTimeout(1000);
  const b = await page.evaluate(ATLAS_PROBE);
  const t = await page.evaluate(() => ({ tier: window.__fire.app.tier.name, rs: window.__fire.app.tier.renderScale, calls: window.__fire.app.renderer.info.render.calls, diag: !!document.getElementById('diag') }));
  check(/šetrný/.test(t.tier) && t.diag && b.res === 64 && b.done && b.fl > 5 && t.calls > 0 && !errs.some((e) => /PAGEERROR/.test(e)), `#safe-diag: ${t.tier}, panel diagnostiky ${t.diag ? 'ano' : 'NE'}, atlas ${b.res}px, plamen R ${b.fl.toFixed(0)}, kreslení ${t.calls}`);
  await browser.close();
}

{ // 5) atlas po buňkách = atlas jedním kreslením (bit po bitu), bake nikdy jedním obřím kreslením
  const { browser, page } = await open({ q: 'tier=0&scn=campfire', vp: { width: 900, height: 600 } });
  const r = await page.evaluate(() => {
    const { bakeAtlas, bakeAtlasSingleDraw } = window.__fire.bake, ren = window.__fire.app.renderer;
    const read = (rt) => { const b = new Uint8Array(rt.width * rt.height * 4); ren.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, b); return b; };
    ren.info.reset(); const calls0 = ren.info.render.calls;
    const A = bakeAtlas(ren, { res: 24, steps: 10 }); const callsTiled = ren.info.render.calls - calls0;
    const B = bakeAtlasSingleDraw(ren, { res: 24, steps: 10 });
    const a = read(A), b = read(B); let diff = 0, max = 0, sum = 0;
    for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) diff++; max = Math.max(max, d); sum += a[i]; }
    A.dispose(); B.dispose();
    return { diff, max, n: a.length, callsTiled, mean: sum / a.length };
  });
  check(r.diff === 0 && r.callsTiled >= 128 && r.mean > 1, `atlas po buňkách vs. jedním kreslením: ${r.diff} rozdílných hodnot z ${r.n} (max ${r.max}), kreslení ${r.callsTiled}`);
  await browser.close();
}
{ // 6) řízený konec (D3): smyčka stojí, kontext uvolněn, žádné hlášení o poruše, obrazovka Spustit znovu
  const { browser, page, errs } = await open({ q: 'scn=campfire', vp: { width: 900, height: 600 }, loop: true });
  await page.waitForTimeout(500);
  const r = await page.evaluate(async () => {
    const F = window.__fire; F.quit();
    await new Promise((res) => setTimeout(res, 600));
    const t = F.app.t; await new Promise((res) => setTimeout(res, 400));
    const l = document.getElementById('loader');
    return { stopped: F.app.stopped, frozen: F.app.t === t, lost: F.app.renderer.getContext().isContextLost(), text: l.innerText, again: !!l.querySelector('button[data-a="again"]'), log: F.DIAG.lines.filter((x) => /KONTEXT ZTRACEN|ukončeno/.test(x)) };
  });
  const ok = r.stopped && r.frozen && r.lost && /ukončen/.test(r.text) && r.again && !r.log.some((x) => /KONTEXT ZTRACEN/.test(x)) && !errs.some((e) => /PAGEERROR/.test(e));
  check(ok, `řízený konec: smyčka ${r.frozen ? 'stojí' : 'BĚŽÍ'}, kontext ${r.lost ? 'uvolněn' : 'DRŽÍ'}, obrazovka ${r.again ? 'Spustit znovu' : 'CHYBÍ'}, hlášení poruchy ${r.log.some((x) => /KONTEXT ZTRACEN/.test(x)) ? 'ANO (chyba)' : 'ne'}`);
  await browser.close();
}
console.log(fail ? `\n${fail} chyb` : '\nstart bez grafiky, ztráty kontextu, diagnostika a šetrný režim ošetřeny');
process.exit(fail ? 1 : 0);
