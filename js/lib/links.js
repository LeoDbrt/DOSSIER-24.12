// Liens profonds : un QR par joueur, un QR par chapitre, un QR pour la porte du sous-sol.
export const PLAYER_IDS = ['charly', 'lou', 'terry', 'celine', 'johan'];
const withSlash = (base) => (base.endsWith('/') ? base : base + '/');
const page = (base, query) => {
  const url = new URL('detective.html', withSlash(base));
  for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));
  return url.toString();
};
export const buildPlayerLink = (base, playerId) => page(base, { p: playerId });
export const buildChapterLink = (base, chapter) => page(base, { c: chapter });
export const buildFinalLink = (base) => page(base, { f: 'cave' });

export function parseLink(url) {
  let params;
  try { params = new URL(url, 'https://local.invalid/').searchParams; } catch { return {}; }
  const out = {};
  const p = params.get('p');
  if (p && PLAYER_IDS.includes(p)) out.playerId = p;
  const c = params.get('c');
  if (c && /^[1-6]$/.test(c)) out.chapter = Number(c);
  if (params.get('f') === 'cave') out.final = true;
  return out;
}
