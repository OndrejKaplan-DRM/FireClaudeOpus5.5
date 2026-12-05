// Skupiny scénářů v levém seznamu FireLab: jediný zdroj skupiny i pořadí (rozhodnutí Ondřeje 2026-12-05, D-059).
// Řazení: od zážehu přes ohně, kapaliny a materiály po velké požáry, výbuchy a zbraně; laboratoř na konci.
export const GROUPS = [
  ['Zážeh a malé plameny', ['lighter', 'spark', 'candle', 'torch']],
  ['Ohně ze dřeva', ['smallFire', 'campfire', 'bonfire', 'whirl']],
  ['Hořlavé kapaliny a plyny', ['diesel', 'dieselBarrel', 'leak', 'trail', 'molotov', 'flamethrower', 'jetFire']],
  ['Pevné materiály a kovy', ['tires', 'thermite']],
  ['Velké požáry', ['car', 'house', 'haystack', 'forest', 'brush']],
  ['Šíření a uzavřený prostor', ['chain', 'flashover']],
  ['Hašení a následky', ['extinguish', 'aftermath']],
  ['Výbuchy plynů, par a prachu', ['barrel', 'acetylene', 'acetyleneCyl', 'dust']],
  ['Trhaviny a pyrotechnika', ['grenade', 'tnt', 'chainBlast', 'fireworks']],
  ['Zbraně', ['pistol', 'machineGun', 'cannon']],
  ['Laboratoř', ['lab', 'blastLab']],
];

/** Doplní scénářům `group` a seřadí pole na místě. Scénář bez skupiny = chyba hned při startu (ne tichá díra v seznamu). */
export function applyGroups(list) {
  const pos = new Map();
  GROUPS.forEach(([g, ids], gi) => ids.forEach((id, i) => pos.set(id, { g, k: gi * 100 + i })));
  const missing = list.filter((s) => !pos.has(s.id)).map((s) => s.id);
  const extra = [...pos.keys()].filter((id) => !list.some((s) => s.id === id));
  if (missing.length || extra.length) throw new Error(`scenarios/groups.js: bez skupiny ${missing.join(', ') || '–'}; neexistuje ${extra.join(', ') || '–'}`);
  for (const s of list) s.group = pos.get(s.id).g;
  list.sort((a, b) => pos.get(a.id).k - pos.get(b.id).k);
  return list;
}
