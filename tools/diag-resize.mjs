import { open } from './harness.mjs';
const html = process.argv[2];
const cases = [[1.25, 1024, 660], [1.5, 853, 553], [1.25, 1536, 690], [1.5, 1280, 575], [1.1, 1163, 750]];
for (const [dpr, w, h] of cases) {
  const { browser, page, errs } = await open({ html, q: 'tier=0', vp: { width: w, height: h }, dpr, loop: true });
  const r = await page.evaluate(() => new Promise((res) => {
    const a = window.__fire.app, p = a.pipeline, orig = p.resize.bind(p); let n = 0; const sizes = new Set();
    p.resize = (w, h) => { n++; sizes.add(w + 'x' + h); return orig(w, h); };
    const f0 = a.renderer.info.render.frame;
    setTimeout(() => res({ n, sizes: [...sizes], frames: a.renderer.info.render.frame - f0, cv: a.canvas.width + 'x' + a.canvas.height, calls: a.renderer.info.render.calls, lost: a.renderer.getContext().isContextLost() }), 3000);
  }));
  console.log(`dpr ${dpr} okno ${w}x${h}: resize ${r.n}× ${JSON.stringify(r.sizes)} plátno ${r.cv} snímků ${r.frames} ztráta ${r.lost} chyb ${errs.filter((e) => e.startsWith('error')).length}`);
  await browser.close();
}
