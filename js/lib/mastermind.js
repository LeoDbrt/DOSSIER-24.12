// Mastermind : une combinaison secrète, des essais, et pour chacun « bien placés » et « mal placés ».

// Compare un essai à la combinaison. Fonctionne aussi avec des doublons (règle classique).
export function score(secret, guess) {
  let well = 0;
  const left = {}; const tried = {};
  secret.forEach((s, i) => {
    if (s === guess[i]) well += 1;
    else { left[s] = (left[s] ?? 0) + 1; tried[guess[i]] = (tried[guess[i]] ?? 0) + 1; }
  });
  const misplaced = Object.keys(tried).reduce((n, k) => n + Math.min(tried[k], left[k] ?? 0), 0);
  return { well, misplaced };
}

// Tire `size` éléments différents parmi `items`.
export function randomSecret(items, size, rng = Math.random) {
  const pool = [...items];
  return Array.from({ length: size }, () => pool.splice(Math.floor(rng() * pool.length), 1)[0]);
}

export const isWin = (result, size) => result.well === size;

// Pour les tests et le contrôle de difficulté : toutes les combinaisons (sans doublon) compatibles avec les essais déjà faits.
export function candidates(items, size, tries) {
  const out = [];
  const build = (acc) => {
    if (acc.length === size) { if (tries.every((t) => { const r = score(acc, t.guess); return r.well === t.well && r.misplaced === t.misplaced; })) out.push([...acc]); return; }
    for (const it of items) if (!acc.includes(it)) build([...acc, it]);
  };
  build([]);
  return out;
}
