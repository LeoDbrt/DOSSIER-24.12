// Convertisseur minutes -> heures et minutes (mission de Terry, chapitre 5). Renvoie null si ce n'est pas un nombre entier positif.
export function minutesToClock(input) {
  const text = String(input ?? '').trim();
  if (!/^\d{1,5}$/.test(text)) return null;
  const n = Number(text);
  return { h: Math.floor(n / 60), m: n % 60 };
}
