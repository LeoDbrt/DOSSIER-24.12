// Énigmes d'ordre à indices : une carte par étape, des indices à croiser, une seule solution possible.
// Types d'indices : first, last, before (a quelque part avant b), offset (b est n places après a),
// notnext (a et b ne sont pas côte à côte), notfirst, notlast.
export function satisfies(order, clue) {
  const i = (id) => order.indexOf(id);
  switch (clue.t) {
    case 'first': return i(clue.a) === 0;
    case 'last': return i(clue.a) === order.length - 1;
    case 'before': return i(clue.a) < i(clue.b);
    case 'offset': return i(clue.b) - i(clue.a) === clue.n;
    case 'notnext': return Math.abs(i(clue.a) - i(clue.b)) !== 1;
    case 'notfirst': return i(clue.a) !== 0;
    case 'notlast': return i(clue.a) !== order.length - 1;
    default: throw new Error(`type d’indice inconnu : ${clue.t}`);
  }
}

const permutations = (list) => (list.length <= 1 ? [list]
  : list.flatMap((x, k) => permutations([...list.slice(0, k), ...list.slice(k + 1)]).map((rest) => [x, ...rest])));

// Tous les ordres qui respectent tous les indices (sert aux tests : il doit en rester exactement un).
export const solutions = (ids, clues) => permutations(ids).filter((order) => clues.every((c) => satisfies(order, c)));

// Un ordre proposé est bon s'il contient exactement les cartes et respecte tous les indices.
export function isSolution(order, ids, clues) {
  return order.length === ids.length && [...order].sort().join('|') === [...ids].sort().join('|')
    && clues.every((c) => satisfies(order, c));
}
