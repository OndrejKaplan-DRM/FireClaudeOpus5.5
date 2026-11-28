# Nástroje pro referenční fotky (Wikimedia Commons)

Pomocné skripty z iterací 6 a 7. Fotky se **necommitují** (D-028), jen seznamy a měření v `dataset/reference/`.

- `getrefs.py` – hledání a stažení kandidátů z Commons podle dotazů (`q*.json`); čeká a opakuje při omezení rychlosti (6–60 s).
- `q1.json`–`q3.json` (iterace 6), `q7.json`, `q7b.json` (iterace 7) – dotazy. Krátké dotazy o 2–3 slovech fungují líp než názvy kategorií.
- `palette.py`, `palette7.py` – výběr a měření palety (barva a jas svítivých pixelů; platí jen pro noční snímky).
- `flamestat.py` – statistika plamene ze snímku. `sheet.py` – přehledová mřížka.

Cesty ve skriptech míří do pracovní složky mimo repo (`/home/claude/work`, `/tmp/refs7`); před spuštěním je uprav.
