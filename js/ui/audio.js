// Lecteur audio : un seul son à la fois, jamais de lecture automatique.
import { img, audio } from '../../data/assets.js';
import { VOICE_BUTTONS } from '../../data/voices.js';

export function createAudioPlayer(AudioCtor = globalThis.Audio) {
  let current = null;
  const stop = () => {
    if (current) { current.pause(); current.currentTime = 0; current = null; }
  };
  return {
    async play(src) {
      stop();
      const sound = new AudioCtor(src);
      current = sound;
      try { await sound.play(); return 'played'; }
      catch (err) {
        if (current === sound) current = null;
        // NotAllowedError : le navigateur veut un nouveau toucher. Autre erreur : fichier absent ou illisible.
        return err?.name === 'NotAllowedError' ? 'blocked' : 'unavailable';
      }
    },
    stop,
  };
}

// Boutons « écouter » et « rejouer » (images, sans texte obligatoire). Renvoie un nettoyeur.
export function mountAudioButtons(el, src, labels, player = createAudioPlayer()) {
  el.innerHTML = '';
  const message = document.createElement('p');
  message.className = 'audio-msg';
  message.hidden = true;
  const make = (iconId, label) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'audio-btn'; b.setAttribute('aria-label', label);
    const i = document.createElement('img'); i.src = img(iconId); i.alt = ''; b.append(i);
    b.addEventListener('click', async () => {
      const result = await player.play(src);
      message.hidden = result === 'played';
      if (result === 'blocked') message.textContent = 'Touche encore pour écouter.';
      if (result === 'unavailable') message.textContent = 'Le son n’est pas encore disponible.';
    });
    return b;
  };
  el.append(make('ui-play', labels.play), make('ui-replay', labels.replay), message);
  const onHidden = () => { if (document.hidden) player.stop(); };
  document.addEventListener('visibilitychange', onHidden);
  return () => { document.removeEventListener('visibilitychange', onHidden); player.stop(); };
}

// Boutons de la voix d'une mission de Charly : seulement si les enregistrements existent (VOICE_BUTTONS dans data/voices.js).
// Sinon la ligne reste cachée. Renvoie un nettoyeur (ou undefined).
export function mountVoice(row, audioId, player) {
  if (!VOICE_BUTTONS) { row.hidden = true; return undefined; }
  return mountAudioButtons(row, audio(audioId), { play: 'Écouter', replay: 'Réécouter' }, player);
}
