# Stažení kandidátů referenčních fotografií z Wikimedia Commons (jen CC / volné dílo). Obrázky mimo repo.
import json, os, sys, time, urllib.parse, urllib.request, re
OUT = sys.argv[1]
UA = 'FireLabRef/1.1 (https://github.com/OndrejKaplan-DRM/FireClaudeOpus5.5; reference study)'
Q = json.load(open(sys.argv[2]))
N = int(sys.argv[3]) if len(sys.argv) > 3 else 5
def get(url, binary=False, tries=9):
    wait = 6
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            d = urllib.request.urlopen(req, timeout=40).read()
            if binary:
                if d[:2] == b'\xff\xd8': return d
            else:
                try: return json.loads(d)
                except Exception: pass
        except Exception as e:
            pass
        time.sleep(wait); wait = min(wait * 1.6, 60)
    return None
meta = {}
mp = os.path.join(OUT, 'candidates.json')
if os.path.exists(mp): meta = json.load(open(mp))
for cat, q in Q.items():
    if any(k.startswith(cat + '_') for k in meta): continue
    if q.startswith('cat:'):
        url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
            'action': 'query', 'format': 'json', 'generator': 'categorymembers', 'gcmtitle': 'Category:' + q[4:], 'gcmtype': 'file',
            'gcmlimit': 40, 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': 960})
    else:
        url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
            'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': 'filetype:bitmap ' + q, 'gsrnamespace': 6,
            'gsrlimit': 14, 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': 960})
    r = get(url)
    if not r or 'query' not in r: print(cat, 'NIC', flush=True); time.sleep(4); continue
    pages = sorted(r['query']['pages'].values(), key=lambda p: p.get('index', 99))
    k = 0
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]
        em = ii.get('extmetadata', {})
        lic = em.get('LicenseShortName', {}).get('value', '')
        if ii.get('mime') != 'image/jpeg' or ii.get('width', 0) < 700: continue
        if not re.match(r'^(CC|Public domain|PD|No restrictions)', lic): continue
        d = get(ii.get('thumburl', ''), binary=True, tries=5)
        if not d: continue
        fn = f'{cat}_{k}.jpg'
        open(os.path.join(OUT, fn), 'wb').write(d)
        art = re.sub(r'<[^>]+>', '', em.get('Artist', {}).get('value', '')).strip()[:80]
        meta[fn] = {'title': p['title'], 'license': lic, 'artist': art, 'url': ii.get('descriptionurl', ''), 'w': ii.get('width'), 'h': ii.get('height'), 'query': q}
        json.dump(meta, open(mp, 'w'), ensure_ascii=False, indent=1)
        k += 1; time.sleep(1.5)
        if k >= N: break
    print(cat, k, flush=True); time.sleep(3)
print('HOTOVO', len(meta))
