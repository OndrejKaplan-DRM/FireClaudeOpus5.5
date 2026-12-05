# Changelog

Formát podle Keep a Changelog. Podrobná rozhodnutí jsou v `DECISIONS.md` (D-001 až D-059), průběh iterací v `TODO.md`.

## [Nevydáno]

### Přidáno
- Standardy STANDARDS (sw-standardy 1.0, etapa S2): `project.json`, deník `.std/`, `CREDITS.md`, tento changelog. D-058.

### Změněno
- Skupiny scénářů v levém seznamu přeuspořádány (11 skupin od zážehu po zbraně, „Velké požáry: auto, dům, stoh, les“
  + křoví); jediný zdroj `src/scenarios/groups.js`, presety v `dataset/presets` mají novou skupinu. D-059.
- Denní jas plamene: strop adaptace 9 → 10,5 (+15 %), podle Ondřejova hodnocení na HD 520.
- HUD při přepnutí kvality ukazuje, co běží na pozadí (překlad shaderů, pečení flipbooků).
- Datované analýzy a hlášení (`ANALYZA_2026-11-27.md`, `ANALYZA_2026-11-28.md`, `HLASENI_2026-11-28_HD520.md`) přesunuty z kořene do `docs/`; odkazy upraveny.
- `fireRows` a `fmtW` vytaženy do `src/scenarios/rows.js`: konec cyklu importů `index.js` ↔ `iter6.js` ↔ `iter7.js`. Chování beze změny (`npm test`, `test:ui`, `test:physics` zelené).

## [artefakt 1795915774-5653] – 2026-11-29

### Opraveno
- Bílé plátno na Intel HD 520: bake atlasu po buňkách s fence, obnova kontextu bez načítání, `?diag=1`, `?safe=1`, hlídač pomalé grafiky. D-057.

## Iterace 7 – 2026-11-28

### Přidáno
- Jádro bez grafiky (`physics/sim.js`), výstřely, hašení, sklo, tavení, saze na zdivu, denní jas; 15 nových scénářů (celkem 39) a 13 modelů (celkem 36). D-049 až D-055.

## Iterace 1–6

Viz `DECISIONS.md` a historii gitu.
