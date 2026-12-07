// Remise à zéro d'un appareil : ouvrir la page avec ?reset=1 efface toute la progression locale,
// puis retire le paramètre de l'adresse (pour ne pas réinitialiser à chaque rechargement).
export function consumeReset(win, store) {
  let url;
  try { url = new URL(win.location.href); } catch { return false; }
  if (url.searchParams.get('reset') !== '1') return false;
  store.clearPrefix('');
  url.searchParams.delete('reset');
  try { win.history.replaceState(null, '', url.pathname + url.search + url.hash); } catch { /* sans effet */ }
  return true;
}
