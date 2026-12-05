# FireLab — instrukce pro AI (čti jako první)

## Co to je
Knihovna **ohňových assetů a efektů** pro 3D FPS engine postavený na Three.js (WebGL2),
plus **prohlížeč** (FireLab), ve kterém se assety předvádějí, měří a exportují.
Autor zadání: Ondřej Kaplan. AI persona v tomto projektu: Kristína (ženský rod, tyká).

Vše je **vlastní práce** generovaná kódem: modely, textury, flipbooky i shadery.
Cizí data se nepoužívají (povolené by byly jen CC0 šablony – zatím žádné nejsou potřeba).

## Navázání a plán
- Postup a zásady: `STRATEGIE.md`. Plán další iterace (projít každý objekt, texturu, fyziku i průběh): `AUDIT.md`.
  Jak začít novou sešnu (repo, GitHub, artefakt, startovní prompt): `NAVAZANI.md`. Reference: `REFERENCE.md`.
- Bílé plátno na Intel HD 520 (`docs/HLASENI_2026-11-28_HD520.md`): příčina nalezena a opravena 2026-11-29 (D-057, bake po
  buňkách); **čeká na ověření na Ondřejově notebooku**. Kdyby to nestačilo: `?diag=1` → protokol od Ondřeje.
- Stav k 2026-11-29: iterace 1–7 hotové + D-057. Iterace 7 = jádro bez grafiky, zbraně, hašení, následky; 39 scénářů, 36 assetů.
  Iterace 8 podle Ondřeje (29. 11.): (a) ověření na hardwaru a dotažení pěti scénářů + (b) stavebnice scény a export
  + (c) vzhled (vektory pohybu, osvětlení kouře); staré scénáře (auto, dům, stoh, les) převést na jeden popis a dát do jedné
  skupiny, všechny zachovat. Plán: `AUDIT.md`, `TODO.md`.
  Artefakt je **veřejný**: novou verzi publikovat jen po výslovném souhlasu Ondřeje v dané sešně (D-055).
- Obecný model (jeden popis ohně a výbuchu, přestup tepla, vznícení, následky): **`MODEL.md`**. Analýza tématu: `docs/ANALYZA_2026-11-27.md`.
  Kritika iterace 6, zobecnění a plán: `docs/ANALYZA_2026-11-28.md`. Co řešily hry a enginy: `RESERSE_HRY.md`.

## Standardy (STANDARDS)
Projekt se řídí skillem sw-standardy: https://github.com/OndrejKaplan-DRM/STANDARDS (etapa S2, D-058).
- Na začátku sešny: `.std/lessons.md` a Varování v `.std/digest.md`; `python3 <STANDARDS>/scripts/std.py session start "co dnes" --repo .`
- Pokus, rozhodnutí, příčina chyby → `std.py log …` hned. Rozhodnutí dál i do `DECISIONS.md`.
- Před commitem `std.py check . --ratchet` (nesmí se nic zhoršit). Konec sešny: `std.py session end "…" --repo .` a kopie
  `.std/journal.jsonl` do `STANDARDS/denik/journal/firelab.jsonl` (stálé pravidlo, bez ptaní).

## Jak spustit
```bash
npm install            # three 0.187 (stejná jako xEngine), esbuild, (playwright je v systému globálně)
npm run build          # → dist/index.html (jeden soubor, vše vložené)
npm run dev            # watch build + http server na :8765
npm test               # headless smoke test všech scénářů (Chrome + swiftshader) → /tmp/firetest_T0/sheet.png
npm run test:physics   # korelace proti literatuře (Node, 1 s)
npm run test:ui        # kliky na záložky, atlas, assety, časovou osu
npm run perf           # CPU cena simulace všech scénářů na T0–T3 → dataset/physics/perf_cpu.json
npm run bake           # dataset/: flipbooky PNG, GLB modely, náhledy, presety JSON (~25 min)
npm run test:xengine   # integrace s xEngine (jádro + vykreslení z klonu, systém fx.fire)
npm run test:audio     # zvuk bez reproduktoru (OfflineAudioContext): hlasy ohně, zpoždění rány, útlum výšek
npm run test:layout   # rozložení při zvětšení stránky (dpr 1–3) a úzkých oknech; nic nesmí přetéct ani růst
npm run test:nogl     # start bez WebGL, ztráta kontextu při startu i za běhu, opakovaná ztráta, ?diag=1, ?safe=1, shoda bake (D-048, D-057)
node tools/diag-gpucost.mjs [scn]                         # cena bake atlasu vs. snímku T0/T1 se synchronizací (swiftshader)
node tools/audio-demo.mjs [outdir]                        # ukázky zvuku do WAV
node tools/tri.mjs <scn> <tier> <seek s> <sim s>          # volání kreslení a △ jednoho snímku
node tools/look.mjs <scn> <tier> <s> "x,y,z" "tx,ty,tz" out.png "<js>"   # snímek s úpravou stavu
node tools/sweep.mjs <tier> "scn1,scn2" "a.flameKey=v" "40,100" out.png [s]  # mřížka scénář × parametr
node tools/seq.mjs <scn> <tier> <t1,t2,..> out.png [cam]   # časová řada snímků
node tools/subcases.mjs <scn> <tier> out.png               # vítr 0–3 a kyslík v mřížce
node tools/probe.mjs <scn> <tier> <s> [cam] [out] [query]   # jeden snímek + statistiky
```
Prohlížeč: otevři `dist/index.html` dvojklikem (funguje z `file://`).
Parametry URL: `?scn=<id>&tier=0..5&wind=0..3&o2=0..1&t=<s>&ui=0`; diagnostika `&diag=1`, šetrný režim `&safe=1`,
bez hlídače pomalé grafiky `&gov=0`.

## Mapa kódu (detail v ARCHITECTURE.md)
- `src/physics/` – čisté funkce bez Three.js (palivo, plamen, kouř, vítr, výbuch, šíření; od iterace 6 materiály, přestup
  tepla a vznícení, jeden popis ohně a výbuchu `spec.js`). Testovatelné v Node.
  Iterace 7: `sim.js` (`FireSim`, `ThermalBody` – simulace bez grafiky), `gun.js` (výstřel), `suppress.js` (hašení).
- `src/fx/` – vizuální efekty (shadery, částice, post-proces). Iterace 7: `gun.js`, `spray.js`, `heatmap.js`, `WallSoot` v `decal.js`.
- `src/assets/` – procedurální modely s LOD a materiál ohořelosti.
- `src/scenarios/` – use casy = složení assetů + efektů z fyzikálního výpočtu.
- `src/engine/` – renderer, stupně kvality, prostředí (vítr, kyslík, čas).
- `src/ui/` – prohlížeč FireLab.
- `tools/` – bake datasetu, testy. `dataset/` – vygenerovaný výstup (commitovaný).
- `src/index.js` → `dist/firelab.module.js` – knihovna pro jiné projekty (ESM, three externí).
- Artefakt FireLab na claude.ai: https://claude.ai/artifact/ALsY87Cfm3Sd3U4eQVJMak (slug 4ba8861b-417a-4687-8f0a-b747ffd677fd, schopnost `downloads`).

## Konvence
- Jednotky **SI** všude (m, s, kg, W, K, Pa). Kód v angličtině, dokumenty a UI česky.
- Fyzika: každý vzorec má v komentáři zdroj a míru jistoty (★1–5). Nevymýšlet čísla bez označení.
- Stupně kvality **T0–T5** (`src/engine/tiers.js`). T0 = ThinkPad T460 (Intel HD 520).
  T3 = herní PC ČR ~35 000 Kč (RTX 4060 třída, 8 GB VRAM), T4 Ultra (4070–4080), T5 Kino (4090/5090). Každý efekt musí mít cestu pro T0.
- Determinismus: všechny generátory berou `seed`; stejný seed = stejný model / flipbook.
- Rozpočty (částice, objemy, △) se kontrolují v `tiers.js`; nikdy je neobcházet natvrdo v efektu.
- Po každé ucelené změně: `npm run build && npm test`, zápis do `TODO.md`, rozhodnutí do `DECISIONS.md`.

## Pasti (ověřené)
- `__fire.settle()` musí končit krokem simulace (uniformy zdrojů se počítají v `FireSource.update` z `flameLum`) – jinak testy první
  scény kreslí se zastaralým jasem (iterace 1 to měla, D-020).
- Jas plamene (`flameLum`) a výbuchů/jisker (`lumRef`) jsou dvě různé věci: sud se Ondřejovi líbí, nesahat na `lumRef` bez srovnání.
- GLSL: `patch` je vyhrazené slovo (WebGL2) – proměnná se tak jmenovat nesmí.
- Průchody přes celou obrazovku se kreslí kamerou s maskou vrstev: po kreslení jiné vrstvy (LAYER_VOL) vrátit `camera.layers.set(0)`,
  jinak se průchod tiše nevykreslí (D-025).
- T3+ má časovou akumulaci objemů: `__fire.shot()` kreslí 10× (dočištění); nový scénář volá `pipeline.resetHistory()`.
- xEngine: vrstva kamery 1 patří zbrani → efekty `setFxLayer(0)`; ve scéně xEngine nesmí být světlo three.js (D-022 hostitele).
- Před-expozice: světla se nastavují až těsně před kreslením (`lights.applyPre`), jinak testy bez smyčky vidí intenzitu × 1.
- `pipeline.depthTexture` se při změně velikosti vyrábí znovu – materiály ji berou každý snímek z `FXWorld.update`, ne při stavbě.
- Testy: `?noloop=1`, simulace přes `window.__fire.ff()`, snímek přes `__fire.shot()` (toDataURL ve stejné úloze).
- Nebuildovat, když běží `npm run bake` nebo testy (stránka se načte s jiným kódem).
- Swiftshader: T2/T3 načtení 20–30 s (bake atlasu + překlad shaderů); na GPU desítky ms.
- Referenční fotky (Commons) se **necommitují** – jen `dataset/reference/manifest.json` (autor, licence, odkaz). D-028.
- Metrika barvy z fotek („svítivé pixely“) platí jen pro noční snímky; ve dne měří oblohu.
- `air.extraUp` je jedno pole pro všechny částice: skládá ho `FXWorld.update` z výbuchů s `mf` (houbový mrak). Kdo ho
  nastaví jinde, přepíše hřib.
- Scénáře s polem podle `tier.id` (`[..][ctx.tier.id]`) musí mít 6 hodnot (T0–T5) nebo `??` – jinak T4/T5 tiše nic (les, D-032).
- Laminární plamen se zapíná malým `turbAmp` (< 0,05); modrá zóna pak jen v plášti (`gBlue`), jinak levandulový nádech.
- Bodové světlo se stínem kreslí stínovou mapu 6×: co vrhá stín, se počítá šestkrát. Porost vrhá stín jen přes náhrady
  ve vrstvě `LAYER_SHADOW` (7); nový instancovaný porost musí udělat totéž (D-034).
- Zvuk se zapíná jen gestem; `fx.audioEvents` se bez zvuku drží na 64 (hostitel bez FireAudio je nevybírá).
- Objemový kouř: kvádr musí mít poloměr ≥ 2 b, jinak jsou vidět svislé hrany (D-036).
- UI: plátno nesmí určovat rozměr rodiče (pružná položka s `min-width:auto` + `width = clientWidth × dpr` se při zvětšení
  stránky sama roztahuje, D-047). Sloupce mřížky `minmax(0,1fr)`, položky `min-width:0`; zkoušet při dpr 1,25 a 1,5.

- Volby zdroje se skládají `{ end: Infinity, ...o }`: klíč `end: undefined` zdroj tiše vypne. `sourceOptions` proto `end`
  vynechává, když doba hoření není konečná; při ručním skládání voleb totéž.
- Hořlavé předměty (`fx.addBurnable`) sčítají dávku jen při skutečné simulaci (`__fire.ff`); skok času (`a.t = …`) je
  přeskočí. Testy scénářů s `Burnable` proto simulují, neskáčou (viz `tools/test.mjs`, `chain`, `acetyleneCyl`).
- Sálání v blízkém poli: body musí ležet na přivráceném povrchu plamene, ne na ose – jinak vychází 2–3× méně a nic se
  nevznítí (D-043).
- Denní jas plamene řídí strop v `App.updateExposure` (D-039); v noci se neuplatní. `lumRef` (výbuchy) se netýká.
- `applyChar({ metal: true })`: bez nastavení `uTmax` se stav plechu odvodí z `uChar/uGlow` (starší scénáře).
- Scénář se zrychleným časem a výbuchem musí před výbuchem přepnout `ctx.setTimeScale(1)`, jinak trosky letí × timeScale.
- `Burnable` je jen obal nad `ThermalBody`: stav měň ve fyzice (`physics/sim.js`), ne ve vizuální vrstvě. Zdroj plamene
  hořlavého předmětu má `Q: () => body.Qnow()` – nepřepisovat ho funkcí času.
- Volby zdroje měněné za běhu: `Object.assign(src.o, extra)` přepíše `mult` neúplným objektem → počet částic NaN a plamen
  zmizí. `mult` slučovat zvlášť (`Object.assign(src.o.mult, extra.mult)`), viz scénář `jetFire`.
- `Debris.burst` přičítá k výšce 0,2 m (nábojnice a střepy posunout dolů). Čas `start`/`end` zdroje se počítá od jeho
  vytvoření, `Q(t)` dostává čas od `start`.
- Výbuchy přes `fx.blast(spec, pos, { src })` (působí na okna, nálože, plameny); `fx.addExplosion` je jen obraz.
- „Shader Error 1282 – VALIDATE_STATUS false“ s prázdným výpisem u všech materiálů naráz = ztráta kontextu, ne chyba
  shaderu; hlášení Chrome o ztrátě na řádku za koncem souboru = přišla zvenčí (proces GPU, ovladač), ne z našeho kódu.
- Úvodní obrazovka nesmí viset: výjimka při startu končí hlášením (`fatal` v `main.js`, D-048). Testy hlídají i prostředí
  uživatele: zvětšení stránky (`test:layout`), start bez WebGL a ztrátu kontextu (`test:nogl`).
- **Žádné jednotlivé kreslení nesmí stát víc než zlomek snímku T0.** Jedno kreslení se nedá přerušit; Windows dává grafice
  2 s, pak ji resetuje (TDR, `0x887A0006` v `chrome://gpu`, bliknutí celé obrazovky). Bake atlasu jedním trojúhelníkem
  přes 2048 × 1024 px to na HD 520 překročil (D-057). Předvýpočty na GPU dělit na dlaždice (`AtlasBake`), rozkládat do
  snímků podle fence. Swiftshader v testech hlídač nemá – délku jednoho kreslení měřit `tools/diag-gpucost.mjs`.
- Po obnovení kontextu three.js obnoví textury, geometrie i programy, **ne obsah render targetů** (atlas, historie). Co se
  do render targetu kreslí jednou, se musí po `webglcontextrestored` nakreslit znovu (`App.onContextRestored`).
  Stránku po ztrátě nikdy nenačítat sama (smyčka, když ztrátu způsobí start).
- Fence (`getSyncParameter`) se v prohlížeči aktualizuje až po návratu do smyčky událostí: v synchronní smyčce (testy,
  `__fire.ff`, simulace hostitele) se nesplní nikdy. `FXWorld.pumpAtlas` to pozná (30 volání pod 2 ms) a dopeče hned.
- Neinicializovaná globální proměnná v GLSL (`float uTime;`) na Direct3D varuje X4000 – inicializovat (`= 0.0`).
- Hledání na Commons: názvy kategorií neodhadovat (většina neexistuje) – krátké textové dotazy o 2–3 slovech fungují líp.
- Commons API omezuje rychlost i při jednom dotazu za pár sekund (sdílená adresa): skript musí čekat a opakovat (6–60 s),
  stažení 120 kandidátů trvá přes hodinu; hledání podle kategorie (`generator=categorymembers`) je přesnější než text.

## Co nedělat
- Nepřidávat CDN závislosti (artefakt i `file://` musí běžet offline).
- Necommitovat LOD nad ~200 k △ jako GLB (generuje se za běhu ze seedu; viz DECISIONS D-007).
- Nepoužívat `pkill -f` v sandboxu (zabije vlastní shell).
- Neměnit význam polí v `scenarios/*.js` bez úpravy `dataset/presets` a dokumentace.
- Nepsat „realistické" u efektu, který jen vypadá dobře – rozlišovat *fyzikálně podložené* a *umělecké*.
