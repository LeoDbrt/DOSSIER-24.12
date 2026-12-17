// Raccourci de répétition : ouvrir la TV avec ?ch6=accusation | aveu | cadeaux | porte saute directement à cette étape du chapitre 6.
// Le paramètre est retiré de l'adresse ensuite (comme ?reset=1), pour ne pas recommencer à chaque rechargement.
export const CH6_STAGES = { accusation: 'accuse', aveu: 'confession', cadeaux: 'gifts', porte: 'cave' };

export function consumeJump(win, store) {
  let url;
  try { url = new URL(win.location.href); } catch { return null; }
  const key = url.searchParams.get('ch6');
  if (!key || !Object.hasOwn(CH6_STAGES, key)) return null;
  const verdict = CH6_STAGES[key];
  store.set('tv.view', 'play');
  store.set('tv.chapter', 6);
  store.set('tv.verdict', verdict);
  url.searchParams.delete('ch6');
  try { win.history.replaceState(null, '', url.pathname + url.search + url.hash); } catch { /* sans effet */ }
  return { verdict };
}
