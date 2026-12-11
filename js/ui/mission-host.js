// Affiche les missions d'un joueur pour un chapitre : charge js/missions/<id>.js, aides, récompense.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { MISSIONS } from '../../data/missions.js';
import { CODE_ORDER, EXIT_CODE } from '../../data/config.js';
import { verifyExitCode } from '../lib/codes.js';
import { iconButton } from './identity.js';
import { TEXTS } from '../../data/texts.js';
import { PLAYERS } from '../../data/players.js';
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
  async function mountOne(mission, card) {
    clear(card);
    if (state.isMissionDone(mission.id)) { const r = el('div'); card.append(r); renderReward(r, mission); return; }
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

  // Mission qui remplace celle d'un joueur parti du jeu : cachée tant qu'un adulte n'entre pas le code.
  // (Les appareils ne se parlent pas : le téléphone de Terry ne peut pas savoir que Charly a quitté.)
  function lockedCard(mission, card) {
    const message = el('p', { class: 'error', role: 'status' });
    const input = el('input', { type: 'tel', inputmode: 'numeric', maxlength: '8', placeholder: 'Code de l’organisateur', 'aria-label': 'Code de l’organisateur' });
    clear(card).append(el('div', { class: 'center-block' },
      el('p', { class: 'muted' }, `Si ${PLAYERS.find((p) => p.id === mission.substituteFor)?.firstName ?? 'un autre joueur'} a quitté le jeu, tu as une mission en plus. Demande le code à Léo, l’organisateur.`),
      input, message,
      iconButton('ui-yes', 'Débloquer', () => {
        if (verifyExitCode(input.value, EXIT_CODE) && input.value.trim() !== '') { state.unlockSubstitute(mission.id); mountOne(mission, card); }
        else message.textContent = 'Ce n’est pas le bon code.';
      })));
  }

  for (const mission of list) {
    const card = el('section', { class: 'mission', 'data-mission': mission.id });
    container.append(card);
    if (mission.substituteFor && !state.isMissionDone(mission.id) && !state.isSubstituteUnlocked(mission.id)) { lockedCard(mission, card); continue; }
    await mountOne(mission, card);
  }
  return () => cleanups.forEach((fn) => fn());
}
