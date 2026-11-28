# Paleta 42 referenčních fotografií (iterace 6): výběr, manifest (autor, licence, odkaz), změřené charakteristiky.
import json, os, shutil, sys, numpy as np
from PIL import Image
SRC, DST, REPO = '/tmp/refs7', '/tmp/refs7sel', sys.argv[1]
SEL = [('eHouse_0','dům','noční požár domu, hasiči'),('eHouse_2','dům','požár domu ve dne, černý kouř'),('fWild_0','les','vzplanutí koruny'),('fForest_0','les','stěna plamenů'),
 ('fForest_3','les','noční záře za hřebenem'),('fCarFire_3','ulice','hořící barikáda, černý kouř'),('fTank_0','výstřel','tank – koule u ústí'),('fTank_1','výstřel','tank – záblesk a prach'),
 ('fTank_3','výstřel','tank – protáhlý plamen'),('fMG_1','výstřel','tank – ohnivá koule a zvířený prach'),('fMG_3','výstřel','automatický kanón'),('fArty_1','výstřel','houfnice – žlutý plamen a prach'),
 ('fRocket_2','výstřel','zpětný plamen pancéřovky'),('fExpl_0','výbuch','ohnivá koule se sprškou jisker'),('fDemo_0','výbuch','koule přecházející v hřib'),('fDemo_3','výbuch','malá nálož, prach'),
 ('fAir_0','výbuch','sloupy kouře po dopadech'),('fMolotov_0','zápalné','zapálená láhev'),('fFlame_3','tryska','pyrotechnický plamen (jevištní efekt)'),('eGasFlare_3','tryska','fléra ve dne'),
 ('fHose_2','hašení','hasiči s proudem před ohněm'),('fFirework_1','pyrotechnika','barevné květy'),('fMg_0','kovy','hořící hořčík'),('fThermite_0','kovy','termit – sprška jisker'),
 ('fBurned_0','škody','vyhořelý interiér'),('eWhirl_0','vír','ohnivý vír')]
cand = json.load(open(f'{SRC}/candidates.json'))
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
out = []
for i, (k, cat, note) in enumerate(SEL):
    fn = f'q{i + 1:02d}_{k}.jpg'; shutil.copy(f'{SRC}/{k}.jpg', f'{DST}/{fn}')
    im = np.asarray(Image.open(f'{SRC}/{k}.jpg').convert('RGB').resize((320, 214))).astype(float)
    L = lin(im); Y = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    flame = (r > 190) & (r - b > 70) & (g > 60)
    m = cand[k + '.jpg']; st = {'scene_median': round(float(np.median(Y)), 3), 'night': bool(np.median(Y) < 0.02), 'dark_frac': round(float((Y < 0.02).mean()), 3), 'flame_frac': round(float(flame.mean()), 3)}
    if flame.sum() > 30:
        fl = L[flame]; mx = fl.max(axis=1); mn = fl.min(axis=1)
        hue = np.degrees(np.arctan2(np.sqrt(3) * (fl[:, 1] - fl[:, 2]), 2 * fl[:, 0] - fl[:, 1] - fl[:, 2]))
        rest = Y[~flame]
        st.update({'flame_hue': round(float(np.median(hue)), 1), 'flame_sat': round(float(np.median((mx - mn) / np.maximum(mx, 1e-6))), 2), 'flame_Y_med': round(float(np.median(Y[flame])), 2), 'flame_Y_p90': round(float(np.percentile(Y[flame], 90)), 2),
                   'flame_over_scene': round(float(np.median(Y[flame]) / max(np.median(rest), 1e-3)), 1), 'clipped': round(float(((r > 250) & (g > 250)).sum() / flame.sum()), 2)})
    out.append({'file': fn, 'category': cat, 'note': note, 'title': m['title'], 'artist': m['artist'], 'license': m['license'], 'url': m['url'], 'stats': st})
json.dump(out, open(f'{REPO}/dataset/reference/palette7.json', 'w'), ensure_ascii=False, indent=1)
for o in out:
    s = o['stats']; print(o['file'][:22].ljust(22), o['category'][:13].ljust(13), 'noc' if s['night'] else 'den', 'tmavé', s['dark_frac'], '| plamen', s.get('flame_frac'), 'odstín', s.get('flame_hue'), 'syt', s.get('flame_sat'), 'Y', s.get('flame_Y_med'), s.get('flame_Y_p90'), '×okolí', s.get('flame_over_scene'), o['license'])
