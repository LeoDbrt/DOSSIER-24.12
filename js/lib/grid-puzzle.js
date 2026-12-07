// Puzzle de déduction (Céline) : toutes les solutions compatibles avec les indices.
function permutations(items) {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}
function satisfies(assign, clue) {
  if (clue.kind === 'is') return assign[clue.row] === clue.col;
  if (clue.kind === 'not') return assign[clue.row] !== clue.col;
  if (clue.kind === 'notAny') return !clue.cols.includes(assign[clue.row]);
  throw new Error(`indice inconnu : ${clue.kind}`);
}
export function solveGrid(rows, cols, clues) {
  return permutations(cols)
    .map((perm) => Object.fromEntries(rows.map((row, i) => [row, perm[i]])))
    .filter((assign) => clues.every((clue) => satisfies(assign, clue)));
}
