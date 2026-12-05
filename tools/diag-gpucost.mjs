// Cena jednotlivých kreslení na GPU (swiftshader) se synchronizací: bake atlasu jedním kreslením (do 2026-11-28) a po
// buňkách (D-057), snímek T0, snímek s objemy T1. Absolutní čísla neplatí pro skutečnou kartu, poměry ano.
// Hledá jediné obří kreslení (hlídač GPU ve Windows má 2 s, pak grafiku resetuje).
// node tools/diag-gpucost.mjs [scn]
import { open } from './harness.mjs';
const scn = process.argv[2] || 'campfire';
const out = {};
for (const tier of [0, 1]) {
  const { browser, page } = await open({ q: `scn=${scn}&tier=${tier}` });
  out['T' + tier] = await page.evaluate(async () => {
    const F = window.__fire, a = F.app, r = a.renderer, gl = r.getContext();
    const px = new Uint8Array(4);
    const sync = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    const time = (fn, n = 1) => { sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) fn(); sync(); return (performance.now() - t0) / n; };
    const { bakeAtlas, bakeAtlasSingleDraw } = window.__fire.bake || {};
    F.ff(1);
    const frame = time(() => F.renderOnce(), 5);
    const o = { res: a.tier.flipbookRes, steps: a.tier.bakeSteps };
    const single = bakeAtlasSingleDraw ? time(() => bakeAtlasSingleDraw(r, o).dispose()) : null;
    const tiled = time(() => bakeAtlas(r, o).dispose());
    const cv = r.domElement;
    return { frame: +frame.toFixed(1), bakeOneDraw: single && +single.toFixed(0), bakeTiled: +tiled.toFixed(0), perCell: +(tiled / 128).toFixed(1),
      canvas: [cv.width, cv.height], oneDrawPerFrame: single && +(single / frame).toFixed(1), cellPerFrame: +(tiled / 128 / frame).toFixed(2) };
  });
  await browser.close();
}
console.log(scn, JSON.stringify(out));
