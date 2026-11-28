import { open } from './harness.mjs';
const tier = process.argv[2] || '0';
const { browser, page, errs } = await open({ q: 'scn=campfire&tier=' + tier });
const r = await page.evaluate(() => {
  const F = window.__fire, a = F.app, gl = a.renderer.getContext();
  const t0 = performance.now(); F.ff(0.2); F.shot(); const first = performance.now() - t0;
  const ps = a.renderer.info.programs.map((p) => {
    const fs = gl.getShaderSource(p.fragmentShader) || '', vs = gl.getShaderSource(p.vertexShader) || '';
    return { n: p.name || '-', t: p.type || '', f: fs.length, v: vs.length, loops: (fs.match(/\bfor\s*\(/g) || []).length, tex: (fs.match(/texture\(/g) || []).length };
  });
  const cv = a.renderer.domElement;
  return { first: Math.round(first), n: ps.length, ps, mem: a.renderer.info.memory, cap: { w: cv.width, h: cv.height } };
});
console.log('T' + tier, 'programů:', r.n, 'první snímek ms (swiftshader):', r.first, 'textur:', r.mem.textures, 'geometrií:', r.mem.geometries);
for (const p of r.ps.sort((a, b) => b.f - a.f)) console.log(String(p.f).padStart(7), 'zn. FS', String(p.v).padStart(6), 'VS  smyček', String(p.loops).padStart(2), ' texture()', String(p.tex).padStart(3), ' ', p.t, p.n);
console.log('chyby:', errs.length, errs.slice(0, 3).join(' | ').slice(0, 300));
await browser.close();
