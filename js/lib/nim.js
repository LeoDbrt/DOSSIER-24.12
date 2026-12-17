// Jeu de Nim (« misère ») : on prend 1 à max objets, celui qui prend le dernier perd.
// Les positions à laisser à l'adversaire sont celles où il reste 1, max+2, 2*(max+1)+1... (reste 1 modulo max+1).

export const isLosing = (left, max = 3) => left % (max + 1) === 1;

// Coup de Pompon : s'il peut, il laisse une position perdante ; sinon (il est déjà perdant) il joue au hasard.
export function pomponMove(left, rng = Math.random, max = 3) {
  const winning = (left - 1) % (max + 1);
  if (winning > 0) return winning;
  return 1 + Math.floor(rng() * Math.min(max, left));
}
