# TODO — co se právě dělá

Stav k 2026-11-29: **iterace 7 + oprava D-057 v `main`**. Vydáno do veřejného artefaktu 29. 11. 02:29 (verze `1795915774-5653`, souhlas Ondřeje – odpověď 1a). Iterace 1 viz git historie.

## Standardy (sw-standardy, audit 2026-12-05, D-058)
Etapa S2 splněna. Zbývá podle priority (`python3 STANDARDS/scripts/std.py check .`, report `.std/out/report.html`):
- [ ] C2 Fyzikální konstanty opsané ve více souborech (293 K ve 4 souborech, 34 ručně psaných π a převodů stupňů) → `physics/constants.js`.
- [ ] B2 Dlouhé funkce (`fx/world.js:328` 239 ř., `integrations/xengine/fire-system.js:75` 214 ř.).
- [ ] D1 Posluchače a interval bez úklidu; `App.dispose()` pro hostitele, který FireLab vypíná.
- [ ] C1 Úložiště v `engine/diag.js` bez schématu (jediné místo, malá priorita).
- [ ] H2 Verze a commit vložit do `dist/` při buildu (esbuild `define`), ukázat v UI.
- [ ] E1 Standardní panel (celá obrazovka, o aplikaci, konec) – rozhodnout, jestli ho FireLab jako laboratoř potřebuje.

## Bílé plátno na Intel HD 520 (hlášení 28. 11. 23:26, data 29. 11. 01:58) – opraveno a ověřeno 5. 12.
- [x] Příčina: bake atlasu jedním kreslením (~140× snímek T0) → TDR ve Windows → ztráta kontextu; po obnově prázdný atlas
      (žádné plameny), po přepnutí kvality druhý bake → bílé plátno. `docs/HLASENI_2026-11-28_HD520.md` (rozuzlení), D-057.
- [x] Bake po buňkách s fence (`AtlasBake`), atlas se nepeče znovu při stejném rozlišení, obnova kontextu bez načítání,
      `?diag=1`, `?safe=1` + tlačítko v Ovládání, shadery na pozadí, hlídač pomalé grafiky. `test:nogl` rozšířený (7 kontrol).
- [x] **Ondřej ověřil na HD 520 (5. 12.):** plameny a kouř na T0 vidí, přepnutí na T1 bez bliknutí (jen čekání → HUD ho teď ukazuje).
- Sondy: `tools/diag-gpucost.mjs` (cena bake vs. snímek), `tools/diag-programs.mjs`, `tools/diag-resize.mjs`.

## Iterace 8 (odpovědi Ondřeje 29. 11.: 2 → a + b + c, 3 → ano; 5. 12.: pořadí c + a, pak b)
- [x] Skupiny scénářů (`scenarios/groups.js`, D-059), denní jas 10,5, HUD čekání.
- [ ] (a) Ověření na hardwaru: po potvrzení D-057 projít všech 39 scénářů na T0 u Ondřeje (seznam co vidí / nevidí),
      změřit snímek; pak dotáhnout pět hrdinských scénářů z `AUDIT.md` (sud s naftou, výstřel z děla, místnost s oknem,
      hašení, řetěz vznícení).
- [ ] Staré scénáře auto, dům, stoh, les → jeden popis (`fireSpec` + `Burnable`/`ThermalBody`) a jedna skupina v seznamu;
      všechny zachovat (žádný nemazat ani neslučovat do jednoho).
- [ ] (b) Stavebnice scény v UI (palivo, množství, okolí, předměty) + export/import JSON pro `FireSim` a hostitele.
- [ ] (c) Vzhled: vektory pohybu ve flipboocích (plynulé prolínání snímků), směrové (šestisměrné) osvětlení kouře.
- Pravidlo z D-057 platí i pro (c): nové předvýpočty na GPU jen po dlaždicích.

## Hotovo (iterace 7 – jádro bez grafiky, zbraně, hašení, následky; Ondřej 2026-11-28 19:46)
- [x] Nezávislá kritika iterace 6 (15 nálezů, 11 opraveno) a dvakrát aliasy: `docs/ANALYZA_2026-11-28.md`.
- [x] Jádro bez grafiky `physics/sim.js` (`ThermalBody`, `FireSim`), strop počtu ohňů, protokol událostí. D-049.
- [x] Nové druhy `fireSpec` (tryska turbulentní, pruh, místnost, kov) a `explosionSpec` (prach, páry, pyrotechnika, film). D-050.
- [x] Výstřely `physics/gun.js` + `fx/gun.js` (7 zbraní jednou funkcí). D-051.
- [x] Hašení `physics/suppress.js` + `fx/spray.js` (hasivo × třída). D-052.
- [x] Sklo, tavení, zdivo, `WallSoot`. D-053. Denní jas, kouřová opona. D-054.
- [x] 15 scénářů (`scenarios/iter7.js`) s levnou, střední a drahou cestou; 13 modelů (`assets/props3.js`). Celkem 39 scénářů, 36 modelů.
- [x] UI: hledání, tepelná mapa, postava, odkaz, události, tři cesty, denní jas. D-055.
- [x] Paleta 26 nových fotek (`dataset/reference/palette7.json`, `REFERENCE.md`), rešerše her a enginů (`RESERSE_HRY.md`).
- [x] Start bez WebGL a ztráta kontextu (D-048), test `test:nogl`; 116 fyzikálních kontrol.

## Otevřené po iteraci 7
- [ ] Ověřit na skutečné grafické kartě (T2–T5) a poslechnout zvuk výstřelů – z mé strany nejde.
- [ ] Jeden model ocelového pláště s obsahem (láhev, sud, granát) místo vyladěných konstant.
- [ ] Vzhled: kapalinové ohně na T0 (řada koulí), záblesk tvarovaný úsťovou brzdou, vír se skutečným stočením plamene.

## Hotovo (oprava 2026-11-28)
- [x] Okno se při zvětšení stránky donekonečna rozšiřovalo (plátno časové osy řídilo šířku). D-047, `npm run test:layout`.

## Hotovo (iterace 6 – rozšíření a zobecnění palety, Ondřej 2026-11-27 18:12)
- [x] Paleta 42 fotek (Commons), měření denního jasu plamene, barev kouře, vyhořelých aut a zuhelnatělého dřeva. `REFERENCE.md`.
- [x] Jeden popis ohně a výbuchu `physics/spec.js` (louže, rozlití, vytékání, hromada, předmět, tryska, knot; trhavina,
      ohnivá koule, směs plynu, tlaková láhev). D-041.
- [x] Přestup tepla, zapálení dávkou, 16 materiálů, hořlavé předměty `fx/burnable.js`. D-043.
- [x] Očouzený a vyhořelý plech (stavy laku, saze, okuje, rez, žhnutí). D-042.
- [x] Denní jas plamene (D-039), černý kouř uhlovodíků (D-040).
- [x] Scénáře: zapalovač, hořící sud s naftou, prostřelený sud s hořícím pramínkem, acetylenová láhev v požáru, řetěz
      vznícení, obecný výbuch. Rekvizity: zapalovač, sud bez víka, láhev a úlomky, paleta, bedna. D-044, D-045.
- [x] xEngine: předvolby z popisu, `heatFluxFull`, `ignitionTimeAt`, návrh komponenty `flammable` (F-10). D-046.
- [x] Dokumenty: `MODEL.md` (obecný model), `docs/ANALYZA_2026-11-27.md` (5Why, konzilium, FAQ, mentální modely, ELI20).

## Další iterace (Ondřej 2026-11-27 17:46)
Paletu FireEngine rozšiřovat a zobecňovat: projít každý objekt, texturu, fyziku i průběh a přiblížit je realitě.
Plán a tabulky se stavem položek: **`AUDIT.md`**. Otevřené otázky na Ondřeje: zvuk do xEngine (FireLab / xEngine),
mlha na oheň (přidat / nechat), poměr hlasitosti (filmový / realistický) – viz `integrations/xengine/NAVRHY.md`.

## Hotovo (iterace 5 – Ondřej: a + b + c + d, hřib a, sud b, komponenta a)
- [x] (d) Výkon porostu: stín z levných náhrad ve vrstvě stínu, tři prstence LOD. Křoví T3 26 → 3,8 M △, les 6,4 → 2,9 M △. D-034.
- [x] (a) Koruny borovic z karet větví s jehličím, plameny přilnuté ke kmeni. D-035.
- [x] (b) Objemový kouř T4/T5 (rozptyl slunce, vlastní stín, podsvícení ohněm). D-036.
- [x] (c) Zvuk: hukot, praskání, lupnutí, rány se zpožděním 343 m/s; test bez reproduktoru, ukázky WAV. D-037.
- [x] Hřib TNT s kondenzačním prstencem; sud ve hře filmový (`barrelFilm`); `xspace.js` pro komponentu ohně. D-038.

## Hotovo (iterace 4 – fotky, oharky, TNT, les zblízka, TAA T2, xEngine pro všechny sešny)
- [x] 39 referenčních fotografií (Commons), srovnání a statistiky barvy, `REFERENCE.md`. Obrázky mimo repo. D-028.
- [x] Plamen podle fotek: jazyky, ostré okraje v metrech, barva podle fotek, zisk tenkých plamenů, vzplanutí. D-028.
- [x] Svíčka: laminární kapka, tmavé jádro u knotu, modrý kalich jen v plášti, prosvícený vosk. D-029.
- [x] Hořící oharky se stopou plamínku a kouře; sazové výrony; dávka oharků při zřícení střechy. D-030.
- [x] 1 t TNT: houbový mrak (prstenec + prachový sloupec), výraznější Wilsonův dóm (Ondřej: b). Výbuchy zblízka: hroudy,
      jemnější výtrysky. D-031.
- [x] Les zblízka: hořící kmeny u kamery, padající hořící větve, tenčí kmeny; oprava – na T4/T5 les nehořel. D-032.
- [x] Časová akumulace objemů i na T2.
- [x] xEngine: `NAVRHY.md`, `MAPA.md`, `SVODNA.md`, `SESNA_A.md` (doplněno), `SESNA_B.md`. D-033.

## Hotovo (iterace 3 – Ondřejova volba: výbuchy + zrno, dům se zřícením)
- [x] Časová akumulace objemů T3–T5 (reprojekce podle vzdálenosti, ořez okolím) – plamen bez zrna i na snímku. D-025.
- [x] Výbuchy: výtrysky zeminy, Wilsonův kondenzační dóm (1 t TNT), dohořívání v mraku, měkké okraje kouře. Sud beze změny. D-026.
- [x] Dům: díra ve střeše s žhnoucím lemem, zřícení střechy (uhlíky, kouř, trosky, vzplanutí). D-027.
- [x] Velké louže: menší ohyb pole a kontrast proužků → plameny místo „mramoru“.
- [x] xEngine: zadání pro sešnu A (`integrations/xengine/SESNA_A.md`), `combat:exploded`, uložení hry, režim bez plátna,
      `tools/test-xengine-node.mjs`. Rozhodnutí: sešna A, submodul.

## Hotovo (iterace 2 – „víc skutečného života“ + xEngine)
- [x] **Plamen v2** (objem): emise–absorpce sazí v rovnováze (κ = 2,7·f_v), teplota svítivých zón `Tlum` (Koseki), horké proužky,
      chladné sazové kapsy, plášť kouře velkých louží se „světelnými skvrnami“, sloupový tvar pro L/D < 3, přerušovaná zóna,
      advekce s virtuálním počátkem (bez vodorovných „plástů“), antialiasovaný šum (oktávy pod stopou pixelu/kroku → střed),
      krok omezený optickou tloušťkou, modrá zóna jen tam, kde nesvítí saze. D-020, D-021.
- [x] **Adaptace oka**: částečná (β = 0,4) + zisk podle optické tloušťky zdroje; výbuchy, jiskry a žhnutí na původním klíči
      (vzhled sudu beze změny). D-020.
- [x] **Kouř v2**: hustota emise podle stupně (`smokeMul`), náběh krytí 0,3 s (žádná mezera nad plamenem), podsvícení ohněm
      stíněné vlastním sloupcem (svítí jen spodek sloupce), světlo v barvě svítivých zón. D-022.
- [x] **Uhlíky v2**: log-normální velikost, pádová rychlost a odpor z fyziky, T podle obtékání (880 + 150√v, strop 1 340 K),
      popel (poklesy jasu), dohoření; praskání dřeva (výstřely drobných jisker). D-023.
- [x] **Lože žhavého uhlí** (instancované, „dýchající“), **aligátoří trhliny** na polenech, dýchání žhnutí všech ohořelých ploch.
      Trojúhelníky ohnišť +20 % (LOD3 60 → 73 k, LOD4 614 → 736 k).
- [x] **Šíření**: žhnoucí lože za čelem (emise, skvrny, dýchání), doutnání – světlý líný kouř za čelem.
- [x] **Stupně T4 Ultra a T5 Kino** (víc kroků paprsku, jemnější okraj, víc částic, kouře a uhlíků); UI je prochází všechny.
- [x] **xEngine**: systém jádra `fx.fire` (`integrations/xengine/`), světlo přes systém `light` (po vrcholech, low ≤ 1),
      vrstva 0, tónová křivka hostitele, události `fire:*`, reakce na `combat:explode`, `heatFlux()` pro poškození.
      Test `npm run test:xengine` (skutečné jádro a vykreslení xEngine z klonu). D-024.
- [x] three 0.170 → 0.187 (stejná verze jako xEngine).
- [x] Nástroje: `tools/look.mjs` (snímek s úpravou stavu), `tools/shot.mjs`, `tools/sweep.mjs` (mřížka scénář × parametr).

## Známé slabiny iterace 6 (priorita shora)
1. **Staré scénáře nejsou přepsané na `fireSpec`** – čísla 18 scénářů a 10 předvoleb zůstávají na dvou místech.
2. **Prostřelený sud**: nad plameny mramorovaný pás (tetelení přes kouř), pruh kapaliny neteče (pevná geometrie),
   čelo plamene postupuje po úsecích skokem.
3. **Řetěz vznícení**: jeden měřicí bod na předmět, žádné zastínění; hořící balík pod plamenem splývá; sesedání měřítkem.
4. **Zapalovač**: špička plamene zrnitá, modrá pata slabá, jiskry delší než na fotce.
5. **Hořící sud**: kouř bez valivých „květáků“ (částice), okraj sudu ve dne viditelně nežhne.
6. **Acetylenová láhev**: čas do roztržení ★2, TNT ekvivalent ★2 (rozsah 0,2–4 kg), úlomky malé.
7. **Denní strop jasu** je umělecký (★2) – ověřeno na sudu nafty a pneumatikách, ostatní denní scény (křoví, TNT, granát)
   jen testem bez chyb a mřížkou T3, ne srovnáním s fotkou.
8. Saze na zdivu a fasádě, sklo, tavení plastů a pryže chybí; hašení chybí.
9. Uložení hry (snapshot xEngine) nenese dávku a stav hořlavých předmětů.

## Známé slabiny starší (priorita shora)
1. **Zrno na T1** zůstává (akumulace je T2+); cena akumulace na T2 nezměřena (odhad ~2 průchody přes obrazovku).
2. **Velké louže (nafta)** jsou lepší, ale pořád trochu „kompaktní“; chybí velké odtržené jazyky v horní třetině a výraznější
   černý plášť. Kouř nad nimi je fyzikálně tmavý (v noci skoro neviditelný) – správně, ale méně efektní.
3. **Pneumatiky ve dne**: plamen u paty malý, sloup kouře hezký. Chce víc plamene po obvodu hromady (víc zdrojů).
4. **Výbuchy**: hřib TNT je z kouřových částic – klobouk zblízka „hrudkovitý“, chybí sukně kondenzace pod kloboukem;
   granát zblízka bez rozstřiku hlíny na kameru (čočka).
5. **Dům**: kouř je hodně podsvícený do červena, chybí čouzení fasády nad okny; díra ve střeše nestíní (stínová mapa ji nevidí).
6. **Les zblízka**: karty jehličí mají jednu texturu (všechny větve stejné), korunový požár jen velkými jazyky; hořící
   koruna zblízka bez plamínků na větvích (jen žhnutí karet).
7. **Svíčka** je oproti fotkám méně sytá (bělavé jádro) – záměrný kompromis mezi okem a fotoaparátem.
8. **Zvuk**: jeden typ praskání pro všechna dřeva, bez ozvěny lesa a budov; louže hučí stejně jako dřevo (jen bez praskání).
   Hladiny jsou řádové (★1–2), neměřené. Do xEngine zatím ne (otázka v `NAVRHY.md`).
9. **Výkon** na skutečném T460 a RTX 4060 nezměřen (sandbox = swiftshader). Záložka Technika v prohlížeči ukáže časy.
10. xEngine: integrace ověřená jen na zkušební stránce se záznamníkem světla a v Node – ve skutečné hře ji zapojí sešna A (`SESNA_A.md`).

## Nápady (neschváleno)
- Objemový kouř pro T4/T5 (3D textura hustoty, 6směrové osvětlení), WebGPU compute částic
- Procedurální zvuk (praskání, hukot, výbuch se zpožděním 343 m/s)
- Hasicí efekty (voda → pára, prášek)
