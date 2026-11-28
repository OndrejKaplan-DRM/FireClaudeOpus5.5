# Denní fotky a rendery: jak moc je plamen jasnější než okolí (lineární jas), barva plamene a černost kouře.
import sys, numpy as np
from PIL import Image
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
for f in sys.argv[1:]:
    im = np.asarray(Image.open(f).convert('RGB').resize((320, 214))).astype(float)
    L = lin(im); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    flame = (r > 190) & (r - b > 70) & (g > 60)
    rest = ~flame
    med = np.median(Y[rest]); p90 = np.percentile(Y[rest], 90)
    if flame.sum() < 30: print(f.split('/')[-1], 'plamen nenalezen', 'median okolí', round(float(med), 3)); continue
    fy = Y[flame]; fl = L[flame]
    mx = fl.max(axis=1); mn = fl.min(axis=1); sat = np.where(mx > 0, (mx - mn) / mx, 0)
    hue = np.degrees(np.arctan2(np.sqrt(3) * (fl[:, 1] - fl[:, 2]), 2 * fl[:, 0] - fl[:, 1] - fl[:, 2]))
    dark = Y < 0.02
    print(f.split('/')[-1], f'plamen {100 * flame.mean():.1f} % | jas plamene medián {np.median(fy):.2f}, p90 {np.percentile(fy, 90):.2f} | okolí medián {med:.3f}, p90 {p90:.3f} | poměr plamen/okolí {np.median(fy) / med:.1f}× (k p90 {np.median(fy) / p90:.1f}×) | odstín {np.median(hue):.0f}°, sytost {np.median(sat):.2f} | velmi tmavé (kouř) {100 * dark.mean():.0f} %')
