// Décodage d'un message écrit en pictogrammes. « reversed » : le message se lit de droite à gauche.
export function decodeGlyphs(message, key, { reversed = false } = {}) {
  const letters = message.map((g) => key[g] ?? '?');
  return (reversed ? letters.reverse() : letters).join('');
}
