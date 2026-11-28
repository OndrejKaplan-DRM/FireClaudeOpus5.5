# Paleta 42 referenčních fotografií (iterace 6): výběr, manifest (autor, licence, odkaz), změřené charakteristiky.
import json, os, shutil, sys, numpy as np
from PIL import Image
SRC, DST, REPO = '/tmp/refs2', '/tmp/refs6', sys.argv[1]
SEL = [('lighterSpark_0','zážeh','jiskry zapalovače'),('dLighter_2','zážeh','plamen zapalovače'),('candle_0','zážeh','svíčka'),
 ('campfire_0','oheň','plameny v noci'),('campfire_1','oheň','odtržený jazyk'),('campfire_2','oheň','jiskry nad ohništěm'),('campfire_3','oheň','polena a žhavé uhlí'),('campfire_4','oheň','malý oheň z dálky'),
 ('cEmbers_0','uhlíky','žhavé lože'),('cEmbers_4','uhlíky','roj jisker'),('cEmbers_5','uhlíky','uhlí s plamínkem'),('grinder_1','jiskry','bruska – vějíř'),('grinder_4','jiskry','bruska – proud'),
 ('tire_3','pneumatiky','den, černý kouř'),('tire_4','pneumatiky','hromada, kouř'),('cStraw_0','sláma','hořící sláma'),('cStraw_4','sláma','bílý dým'),('cStraw_5','sláma','pás plamenů ve dne'),
 ('carFire_3','auto','výcvikový požár'),('carFire_4','auto','požár auta ve dne'),('carWreck_0','vyhořelé auto','rez, saze, bílý popílek'),('carWreck_2','vyhořelé auto','hranice shořelého laku'),('carWreck_4','vyhořelé auto','starý vrak'),
 ('cHouse_0','dům','noční požár'),('cHouse_3','dům','střecha, černý kouř'),('cFlash_1','dům','plameny pod stropem'),('cSoot_2','škody','saze nad okny'),('cChar_0','škody','zuhelnatělý pařez'),('cChar_1','škody','aligátoří trám'),
 ('dKuwait_1','kapaliny','hořící ropná jezera'),('dKuwait_2','kapaliny','hořící vrt'),('dWall_1','ohnivá koule','benzínová stěna ohně'),('dWall_2','ohnivá koule','benzínová stěna ohně'),('cFireball_0','ohnivá koule','stoupající hřiby'),
 ('detonation_0','výbuch','ohnivá koule a prach'),('detonation_2','výbuch','koule se střepinami'),('detonation_3','výbuch','sloup prachu a hřib'),('detonation_4','výbuch','černý mrak s ohněm'),('cExpl_1','výbuch','výtrysky zeminy'),('cExpl_4','výbuch','velká koule u vozidel'),
 ('dWeld_0','plyn','hořák – předmíšený plamen'),('cHaze_4','tetelení','tetelení vzduchu')]
cand = json.load(open(f'{SRC}/candidates.json'))
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
out = []
for i, (k, cat, note) in enumerate(SEL):
    fn = f'p{i + 1:02d}_{k}.jpg'; shutil.copy(f'{SRC}/{k}.jpg', f'{DST}/{fn}')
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
json.dump(out, open(f'{REPO}/dataset/reference/palette6.json', 'w'), ensure_ascii=False, indent=1)
for o in out:
    s = o['stats']; print(o['file'][:22].ljust(22), o['category'][:13].ljust(13), 'noc' if s['night'] else 'den', 'tmavé', s['dark_frac'], '| plamen', s.get('flame_frac'), 'odstín', s.get('flame_hue'), 'syt', s.get('flame_sat'), 'Y', s.get('flame_Y_med'), s.get('flame_Y_p90'), '×okolí', s.get('flame_over_scene'), o['license'])
