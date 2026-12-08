// Affiche les missions d'un joueur pour un chapitre : charge js/missions/<id>.js, aides, récompense.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { MISSIONS } from '../../data/missions.js';
import { CODE_ORDER } from '../../data/config.js';
import { TEXTS } from '../../data/texts.js';
import { createAudioPlayer } from './audio.js';
import { mountHints } from './hints-ui.js';
import { mountQuitChoice } from './quit.js';

function renderReward(box, mission) {
  clear(box).className = 'reward';
  if (mission.symbol) box.append(el('img', { src: img(`symbol-${mission.symbol}`), alt: '' }),
    el('p', { class: 'muted' }, 'Montre ce symbole à l’écran commun.'),
    el('p', { class: 'muted' }, TEXTS.rewardSymbolOrder));
  if (mission.rewardImage) box.append(el('img', { class: 'hideout', src: img(mission.rewardImage), alt: '' }));
  if (mission.rewardText) box.append(el('p', { class: 'reward-text' }, mission.rewardText));
  if (mission.digit !== undefined) box.append(el('div', { class: 'digit' }, String(mission.digit)),
    el('p', { class: 'muted' }, `Ton chiffre. Place numéro ${CODE_ORDER.indexOf(mission.digitFor) + 1} du code.`));
}

export function missionsFor(playerId, chapter) {
  return MISSIONS.filter((m) => m.chapter === chapter && m.player === playerId);
}

export async function mountMissions(container, { chapter, player, state }) {
  clear(container);
  const audioPlayer = createAudioPlayer();
  const cleanups = [() => audioPlayer.stop()];
  const list = missionsFor(player.id, chapter);
  if (list.length === 0) container.append(el('p', { class: 'muted' }, 'Rien à faire ici pour le moment. Écoute les autres !'));
  for (const mission of list) {
    const card = el('section', { class: 'mission', 'data-mission': mission.id });
    container.append(card);
    if (state.isMissionDone(mission.id)) { const r = el('div'); card.append(r); renderReward(r, mission); continue; }
    const body = el('div');
    const hintsBox = el('div');
    card.append(body, hintsBox);
    try {
      const mod = await import(`../missions/${mission.id}.js`);
      cleanups.push(mountHints(hintsBox, mission, { player, audioPlayer }));
      const done = (result = {}) => {
        state.completeMission(mission.id);
        clear(card); const r = el('div'); card.append(r); renderReward(r, mission);
        if (result.afterReward) result.afterReward(card);
      };
      const cleanup = mod.mount(body, { mission, state, player, audio: audioPlayer, done,
        askQuit: (target, onContinue) => mountQuitChoice(target, { player, state, onContinue }) });
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    } catch (err) {
      console.error(`Mission ${mission.id} : chargement impossible`, err);
      clear(body).append(el('p', { class: 'muted' }, 'Cette mission arrive bientôt.'));
    }
  }
  return () => cleanups.forEach((fn) => fn());
}
