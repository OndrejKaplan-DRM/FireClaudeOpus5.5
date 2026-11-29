// Diagnostický protokol startu a běhu (D-057). Vede se vždy (levné); s ?diag=1 se navíc po každém kroku čeká na GPU
// (readPixels 1×1), měří se čas a kontroluje ztráta kontextu, a protokol je vidět v panelu s tlačítkem Kopírovat.
// Ztráty kontextu se počítají přes sessionStorage: opakovaná ztráta = šetrný režim místo dalšího pokusu (žádná smyčka).
export const DIAG = { on: false, t0: performance.now(), lines: [], max: 600, onLine: null, gl: null };

export function dlog(msg) {
  const line = `${((performance.now() - DIAG.t0) / 1000).toFixed(2).padStart(6)} s  ${msg}`;
  DIAG.lines.push(line);
  if (DIAG.lines.length > DIAG.max) DIAG.lines.splice(0, DIAG.lines.length - DIAG.max);
  if (DIAG.on) console.log('[FireLab] ' + line);
  DIAG.onLine?.(line);
  return line;
}

/** Jen v režimu diag: počkat na dokončení práce GPU a zapsat čas, stav kontextu a chybu GL. */
export function dsync(label) {
  const gl = DIAG.gl;
  if (!DIAG.on || !gl) return;
  const t = performance.now();
  let err = 0;
  try { const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); err = gl.getError(); } catch (e) { err = String(e.message || e); }
  dlog(`${label}: GPU hotovo za ${(performance.now() - t).toFixed(0)} ms, kontext ${gl.isContextLost() ? 'ZTRACEN' : 'ok'}${err ? ', chyba GL ' + err : ''}`);
}

const LOSS_KEY = 'firelab.contextLosses';
export function recordLoss() {
  const now = Date.now();
  let a = [];
  try { a = JSON.parse(sessionStorage.getItem(LOSS_KEY) || '[]'); } catch { /* nic */ }
  a = a.filter((t) => now - t < 10 * 60e3).concat(now).slice(-10);
  try { sessionStorage.setItem(LOSS_KEY, JSON.stringify(a)); } catch { /* soukromé okno */ }
  return a.filter((t) => now - t < 120e3).length; // ztrát za poslední 2 minuty včetně této
}
export function recentLosses() {
  try { const now = Date.now(); return JSON.parse(sessionStorage.getItem(LOSS_KEY) || '[]').filter((t) => now - t < 120e3).length; } catch { return 0; }
}

/** Zachytit chyby konzole (three.js hlásí chyby shaderů přes console.error) – rozhoduje první, ne poslední. */
export function hookConsole() {
  let n = 0;
  const wrap = (kind) => {
    const orig = console[kind].bind(console);
    console[kind] = (...args) => {
      if (n < 40) { n++; dlog(`console.${kind}: ` + args.map((x) => (typeof x === 'string' ? x : x?.message || String(x))).join(' ').replace(/\s+/g, ' ').slice(0, 260)); }
      orig(...args);
    };
  };
  wrap('error'); wrap('warn');
  addEventListener('error', (e) => dlog('chyba skriptu: ' + (e.message || e.error?.message || '?')));
  addEventListener('unhandledrejection', (e) => dlog('nezachycený slib: ' + (e.reason?.message || e.reason)));
}

export function diagText() { return 'FireLab – protokol\n' + location.href.split('?')[0] + '?' + location.search.slice(1) + '\n' + navigator.userAgent + '\n\n' + DIAG.lines.join('\n'); }

export async function copyDiag(btn) {
  const txt = diagText();
  try { await navigator.clipboard.writeText(txt); if (btn) btn.textContent = 'Zkopírováno'; return; } catch { /* iframe bez práva schránky */ }
  const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:0;top:0;width:60vw;height:40vh;z-index:99'; document.body.append(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* nic */ }
  if (ok) { ta.remove(); if (btn) btn.textContent = 'Zkopírováno'; } else if (btn) btn.textContent = 'Označeno – Ctrl+C';
}

/** Panel s živým protokolem (jen ?diag=1). */
export function diagPanel() {
  const p = document.createElement('div');
  p.id = 'diag';
  p.innerHTML = '<div class="dh"><b>Diagnostika FireLab</b><span><button data-a="copy">Kopírovat protokol</button> <button data-a="hide">Skrýt</button></span></div><pre></pre>';
  const pre = p.querySelector('pre');
  pre.textContent = DIAG.lines.join('\n');
  DIAG.onLine = (l) => { pre.textContent += (pre.textContent ? '\n' : '') + l; pre.scrollTop = pre.scrollHeight; };
  p.addEventListener('click', (e) => {
    const a = e.target?.dataset?.a;
    if (a === 'copy') copyDiag(e.target);
    if (a === 'hide') p.classList.toggle('min');
  });
  document.body.append(p);
  return p;
}
