# NAVAZANI — jak začít další sešnu FireLab

## Repo a GitHub
- Repo: **https://github.com/OndrejKaplan-DRM/FireClaudeOpus5.5** (větev `main`; adresa malými písmeny jen přesměrovává).
- V sandboxu: nástroj `add_repo` (owner `OndrejKaplan-DRM`, repo `FireClaudeOpus5.5`, přístup push), pak klon,
  `npm install`, `npm run build`, `npm test`. Push: `git -c push.negotiate=true push origin HEAD:main`, ověřit `git ls-remote origin main`.
- Autor commitů: `Claude (Kristína) <noreply@anthropic.com>`; na konci zprávy atribuční řádky sešny.
- Artefakt FireLab na claude.ai: https://claude.ai/artifact/ALsY87Cfm3Sd3U4eQVJMak
  (slug `4ba8861b-417a-4687-8f0a-b747ffd677fd`, schopnost `downloads`; publikace `publish_files` s `dist/index.html`,
  `base_version` z `get_artifact`).
- xEngine (jen ke čtení, kvůli testu integrace): `OndrejKaplan-DRM/xEngine`, klon do `/home/claude/ondrejkaplan-drm/xengine`,
  `XENGINE=<cesta> npm run test:xengine`. **Do xEngine se nezapisuje.**

## Stav 2026-12-05 večer
- D-057 ověřená Ondřejem na HD 520 (plameny a kouř na T0, T1 bez bliknutí). D-059: skupiny scénářů (`scenarios/groups.js`),
  denní jas 10,5, HUD čekání. Na `main` (c1bf945), **do artefaktu nevydáno** (souhlas pro tuto sešnu nebyl).
- Větev `standardy`: proutek sw-standardy 1.2, jen úsilí 1 (D3 Ukončit, D5 zvuk ve skryté kartě, H2/I5 údaje o sestavení
  a `dist/BUILD.json`, C4 jeden globál `__fire`, B5 úklid). Křivka S2 64/72/82 → 77/82/90 %. Do `main` až se souhlasem.
- Další: iterace 8 v pořadí (c) vzhled – vektory pohybu ve flipboocích, směrové osvětlení kouře (bake jen po dlaždicích,
  D-057) + (a) ověření na hardwaru a pět hrdinských scénářů; pak (b) stavebnice scény a export.

## Stav po opravě D-057 (2026-11-29 v noci)
- Bílé plátno na HD 520 vyřešené v kódu: bake atlasu po buňkách (příčina: jedno obří kreslení → reset grafiky Windows),
  obnova kontextu bez načítání, `?diag=1`, `?safe=1`, hlídač pomalé grafiky. Rozbor: `docs/HLASENI_2026-11-28_HD520.md`
  (rozuzlení na konci), D-057. **Čeká na ověření u Ondřeje.**
- **Artefakt vydán 2026-11-29 02:29 jako verze `1795915774-5653`** (iterace 7 + D-057; `main` 950fe52) s Ondřejovým souhlasem.
- Ondřej 29. 11.: vydávat do veřejného artefaktu ano (1a); iterace 8 = a + b + c (`AUDIT.md` nahoře); staré scénáře do
  jedné skupiny, všechny zachovat; denní jas zatím neposoudil (plameny neviděl).
- Předávka sešny 28. 11.: projekt `claude/FireLab_predavka_2026-11-28_cast1.md` … `_cast3.md`.

## Stav po iteraci 7 (2026-11-28 v noci)
- `main` obsahuje iteraci 7: 39 scénářů, 36 modelů, jádro bez grafiky (`physics/sim.js`), zbraně, hašení, následky, UI.
  Commity: `400d72a` (rozložení D-047), `768e17c` (start bez WebGL D-048), `7cef94c` (iterace 7), `d5c4d18` (dataset).
- **Artefakt je sdílený veřejně** a obsahuje jen verzi `1795893249-6463` (oprava rozložení D-047). Novou verzi smím zapsat
  až po Ondřejově výslovném souhlasu; do té doby dostává `dist/index.html` jako soubor.
- Ondřej hlásil 21:11, že se artefakt nespustil („Error creating WebGL context“), a 23:26, že se spustí, ale **pohled je
  bílý** (Intel HD 520, kontext se ztratí v prvním snímku). Příčina neznámá. **První úkol další sešny:**
  `docs/HLASENI_2026-11-28_HD520.md` (rozbor, co chtít od Ondřeje, plán opravy – návrh D-057). Na naší straně zatím D-048.
- Předávka sešny 27.–28. 11.: projekt `claude/FireLab_predavka_2026-11-28_cast1.md` … `_cast3.md`.
- Testy: fyzika 116, kouřové T0 a T3 všech 39 scénářů, UI, rozložení (dpr 1–3), start bez WebGL, zvuk, xEngine.
- Otevřené otázky pro Ondřeje a plán iterace 8: `AUDIT.md` (první oddíl), `TODO.md` („Otevřené po iteraci 7“).
- Číst navíc: `docs/ANALYZA_2026-11-28.md`, `RESERSE_HRY.md`, `MODEL.md` §9–14.

## Stav po iteraci 6 (2026-11-27 večer)
- `main`: 23bac35 (iterace 6: kód a dokumenty), 27d1ac9 (dataset). Artefakt FireLab verze `1795804912-6128`.
- Testy na tomto stavu: fyzika, T0 a T3 (24 scénářů), UI, zvuk, integrace s xEngine `main` 1f2e623 – vše bez chyb.
- Otevřené otázky pro Ondřeje jsou na konci zprávy z iterace 6 (hořlavé předměty do xEngine, přepis starých scénářů,
  filmová nebo fyzikální láhev, denní jas, co dál).

## Co číst jako první (v tomto pořadí)
1. `CLAUDE.md` – pravidla, příkazy, pasti.
2. `STRATEGIE.md` – postup a zásady.
3. `TODO.md` – stav a známé slabiny.
4. `AUDIT.md` – plán další iterace (projít každý objekt, texturu, fyziku i průběh).
5. `DECISIONS.md` – proč je co tak (D-001 až D-046), hlavně D-020 (jas), D-028 (reference), D-039–D-046 (iterace 6).
   `MODEL.md` – obecný model ohně (jeden popis, přestup tepla, vznícení, následky, kde se šetří).
6. `REFERENCE.md` – referenční fotografie a jejich autoři.
7. `integrations/xengine/README.md` – rozcestník pro xEngine.

## Startovní prompt (ke zkopírování)
> Ahoj Kristíno, navazujeme na FireLab (FireEngine) – ohňové assety a fyziku ohně pro 3D FPS engine.
> Repo https://github.com/OndrejKaplan-DRM/FireClaudeOpus5.5 (main). Přidej si ho (`add_repo`, push), naklonuj a přečti
> CLAUDE.md, STRATEGIE.md, TODO.md, AUDIT.md a DECISIONS.md. Předávka z 2026-11-28 je v projektu
> `claude/FireLab_predavka_2026-11-28_cast1.md` … `_cast3.md` – přečti ji celou.
> Stav: iterace 7 hotová v `main` (39 scénářů, jádro bez grafiky, zbraně, hašení, následky), v artefaktu je jen stará verze.
> První úkol: `docs/HLASENI_2026-11-28_HD520.md` – na mém notebooku (Intel HD 520) je pohled bílý, grafický kontext se ztratí
> v prvním snímku. Udělej pojistku proti smyčce znovunačítání, diagnostický start, šetrný první snímek a nouzovou cestu,
> otestuj a pošli mi soubor; do veřejného artefaktu publikuj až po mém výslovném souhlasu.
> Potom pokračuj podle AUDIT.md (iterace 8) a mých odpovědí na otázky z předávky. Na konci mi dej 3–5 otázek a/b.
