# FireLab – autoři, zdroje a licence

Stav k 2026-12-05.

## Autorství
- Zadání a odborná kontrola: Ondřej Kaplan. Kód, modely, textury, flipbooky a shadery napsal podle zadání Claude (Kristína, Claude Opus 5.5, Anthropic).
- Licence projektu: CC0-1.0 (`package.json`).

## Data v repu
| Co | Původ | Licence |
|---|---|---|
| `dataset/` (flipbooky, meshe, náhledy, presety, textury, fyzika) | vlastní práce, generuje `npm run bake` (`tools/bake.mjs`) ze zdrojů v `src/` se semínkem (deterministicky) | CC0-1.0 jako projekt |
| `dataset/reference/` (`manifest.json`, `palette6.json`, `palette7.json`, `color_stats.json`) | statistiky barev z referenčních fotek Wikimedia Commons; **fotky se necommitují** (D-028), autor, licence a odkaz každé fotky jsou v `manifest.json` | vlastní odvozená čísla; fotky patří jejich autorům |
| Zvuky | syntéza za běhu (`src/audio/fireAudio.js`), žádné nahrávky | CC0-1.0 jako projekt |
| `dist/` | sestavení ze `src/` (`npm run build`) | CC0-1.0 + licence knihoven níže |

## Knihovny
| Knihovna | Použití | Licence |
|---|---|---|
| three.js 0.187 | vykreslování; je součástí `dist/index.html` | MIT, © three.js authors |
| esbuild | jen sestavení, do výstupu se nedostane | MIT |

Cizí modely, textury, písma ani nahrávky se nepoužívají (CLAUDE.md). Kdyby přibyla CC0 šablona, zapiš ji sem s odkazem.
