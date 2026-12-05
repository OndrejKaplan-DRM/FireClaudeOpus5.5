// Společné řádky fyziky pro panel scénáře. Samostatný modul: index.js, iter6.js a iter7.js ho sdílí bez cyklu importů (D-058).
export const fmtW = (q) => (q >= 1e6 ? (q / 1e6).toFixed(2) + ' MW' : q >= 1e3 ? (q / 1e3).toFixed(1) + ' kW' : q.toFixed(0) + ' W');
const deg = (r) => ((r * 180) / Math.PI).toFixed(0) + '°';

/** Standardní řádky fyziky pro hořící zdroj */
export function fireRows(src, label = '') {
  const ph = src.ph || src.physics(0), f = src.fuel, p = label ? label + ': ' : '';
  return [
    [p + 'Palivo', f.name, `ΔHc ${(f.dHc / 1e6).toFixed(1)} MJ/kg`],
    [p + 'Tepelný výkon Q', fmtW(ph.Q), 'model scénáře'],
    [p + 'Výška plamene L', ph.L.toFixed(ph.L < 1 ? 3 : 2) + ' m', src.o.L ? 'měřená hodnota' : 'Heskestad ★5'],
    [p + 'Náklon plamene', deg(ph.tilt.theta) + `  (u* = ${ph.tilt.us.toFixed(2)})`, 'AGA ★4'],
    [p + 'Teplota svítivé zóny', ph.T.toFixed(0) + ' K', 'pyrometrie sazí ★3'],
    [p + 'Pulzace plamene', ph.fp.toFixed(1) + ' Hz', 'Cetegen & Ahmed ★4'],
    [p + 'Optická tl. kouře τ', ph.tau.toFixed(2), 'Mulholland σs ★3'],
    [p + 'Ekvivalenční poměr Φ', ph.vent.phi.toFixed(2) + `  saze ×${ph.vent.sootMul.toFixed(2)}`, 'Tewarson ★2'],
    [p + 'Výtěžek sazí / CO', (f.ys * ph.vent.sootMul).toFixed(3) + ' / ' + Math.max(f.yCO, ph.vent.coYield).toFixed(3) + ' kg/kg', 'SFPE ★3'],
    [p + 'Svítivost', ph.I < 1e4 ? ph.I.toFixed(1) + ' cd' : (ph.I / 1e3).toFixed(0) + ' kcd', 'odhad ★2'],
  ];
}
