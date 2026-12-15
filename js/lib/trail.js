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
