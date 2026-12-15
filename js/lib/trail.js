// Piste de bottes : des cases qui pointent vers la suivante. Renvoie où la piste finit et en combien de pas.
const MOVES = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };

// end : 'target' (case X), 'dead' (cul-de-sac), 'out' (sort de la carte) ou 'loop' (tourne en rond).
export function followTrail(grid, x, y) {
  const seen = new Set();
  let steps = 0;
  for (;;) {
    const cell = grid[y]?.[x];
    if (cell === 'X') return { end: 'target', steps };
    if (!(cell in MOVES)) return { end: 'dead', steps };
    const key = `${x},${y}`;
    if (seen.has(key)) return { end: 'loop', steps };
    seen.add(key);
    x += MOVES[cell][0]; y += MOVES[cell][1]; steps += 1;
    if (grid[y]?.[x] === undefined) return { end: 'out', steps };
  }
}

// Les cases visitées par une piste, dans l'ordre (la case de départ comprise, la case d'arrivée comprise).
export function trailPath(grid, x, y) {
  const seen = new Set();
  const path = [];
  for (;;) {
    const cell = grid[y]?.[x];
    if (cell === undefined) return path;
    const key = `${x},${y}`;
    if (seen.has(key)) return path;
    seen.add(key); path.push({ x, y });
    if (!(cell in MOVES)) return path;
    x += MOVES[cell][0]; y += MOVES[cell][1];
  }
}

// Verdict d'une piste : arrive-t-elle à la porte, passe-t-elle par toutes les marques (flaques) ?
export function judgeTrail(grid, start, marks) {
  const reaches = followTrail(grid, start.x, start.y).end === 'target';
  const path = trailPath(grid, start.x, start.y);
  const paint = marks.every((m) => path.some((c) => c.x === m.x && c.y === m.y));
  return { reaches, paint };
}
