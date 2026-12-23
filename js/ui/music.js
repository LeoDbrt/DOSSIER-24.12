// Musique de fond de la TV pendant le jeu : très basse, elle alterne piano et nappe (une seule boucle, sfx-music.mp3).
// Elle se tait pendant le film et le message du Père Noël, et s'efface un instant quand un autre son passe.
// Touche M ou bouton « Musique » : pour les missions où Johan et Lou doivent écouter leur téléphone.
export const LEVEL = 0.6;
export const DUCKED = 0.38;
const FADE_IN = 4;

export function createMusic(sfx, store, { every = 1000 } = {}) {
  let on = store.get('tv.music', true); let wanted = false; let track = null; let poll = 0; let back = 0;
  const begin = () => {
    if (!wanted || !on || track) return;
    track = sfx.track('music', { loop: true, gain: LEVEL, fadeIn: FADE_IN });
    clearTimeout(poll);
    if (!track) poll = setTimeout(begin, every); // pas encore chargée, ou le navigateur attend un premier clic
  };
  const end = (fade) => { clearTimeout(poll); clearTimeout(back); track?.stop(fade); track = null; };
  return {
    start() { wanted = true; begin(); },
    stop(fade = 1.5) { wanted = false; end(fade); },
    // Baisse pendant `ms`, puis remonte doucement.
    duck(ms = 1800) {
      if (!track) return;
      track.level(DUCKED, 0.15); clearTimeout(back);
      back = setTimeout(() => track?.level(LEVEL, 1.5), ms);
    },
    on: () => on,
    toggle() { on = !on; store.set('tv.music', on); if (on) begin(); else end(1.2); return on; },
  };
}
