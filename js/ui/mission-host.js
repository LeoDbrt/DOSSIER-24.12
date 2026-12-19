// Affiche les missions d'un joueur pour un chapitre : charge js/missions/<id>.js, aides, récompense.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { MISSIONS } from '../../data/missions.js';
import { CODE_ORDER, EXIT_CODE } from '../../data/config.js';
import { verifyExitCode, checkAnswer } from '../lib/codes.js';
import { iconButton } from './identity.js';
import { TEXTS } from '../../data/texts.js';
import { PLAYERS } from '../../data/players.js';
import { createAudioPlayer } from './audio.js';
import { mountHints } from './hints-ui.js';
import { mountQuitChoice } from './quit.js';
import { mountTutorial } from './tutorial.js';
import { photo } from './photo.js';

function renderReward(box, mission) {
  clear(box).className = 'reward';
  if (mission.symbol) box.append(el('img', { src: img(`symbol-${mission.symbol}`), alt: '' }),
    el('p', { class: 'muted' }, 'Montre ce symbole à l’écran commun.'),
    el('p', { class: 'muted' }, TEXTS.rewardSymbolOrder));
  if (mission.rewardImage) box.append(photo(mission.rewardImage));
  if (mission.rewardText) box.append(el('p', { class: 'reward-text' }, mission.rewardText));
  // Code à taper sur l'écran commun pour montrer un message à tout le monde (les appareils ne se parlent pas).
  if (mission.giftImage) box.append(el('h2', {}, 'Ton cadeau t’attend !'), photo(mission.giftImage), el('p', {}, mission.giftText));
  if (mission.giftTagNote) box.append(el('p', { class: 'gift-tag-note' }, mission.giftTagNote));
  if (mission.tvCode) box.append(el('p', { class: 'muted' }, mission.tvCodeLabel ?? 'Code à taper sur l’écran commun pour montrer ce message à tout le monde :'), el('div', { class: 'tv-code' }, mission.tvCode));
  if (mission.digit !== undefined) box.append(el('div', { class: 'digit' }, String(mission.digit)),
    el('p', { class: 'muted' }, `Ton chiffre. Place numéro ${CODE_ORDER.indexOf(mission.digitFor) + 1} du code.`));
  // Pour un tout-petit : le chiffre se compte aussi en images.
  if (mission.digitSymbol) box.append(el('div', { class: 'digit-icons', 'aria-hidden': 'true' },
    Array.from({ length: mission.digit }, () => el('img', { src: img(`symbol-${mission.digitSymbol}`), alt: '' }))));
}

export function missionsFor(playerId, chapter) {
  return MISSIONS.filter((m) => m.chapter === chapter && m.player === playerId);
}

export async function mountMissions(container, { chapter, player, state }) {
  clear(container);
  const audioPlayer = createAudioPlayer();
  const cleanups = [() => audioPlayer.stop()];
  // Mission « en plus » d'un joueur parti : invisible tant que l'organisateur n'a pas fait scanner le QR de remplacement.
  const hiddenSubstitute = (m) => Boolean(m.substituteFor) && !m.unlockWord && !state.isMissionDone(m.id)
    && !state.isSubstituteUnlocked(m.id) && !state.isSubstituteRevealed(m.substituteFor);
  const list = missionsFor(player.id, chapter).filter((m) => !hiddenSubstitute(m));
  if (list.length === 0) container.append(el('p', { class: 'muted' }, 'Rien à faire ici pour le moment. Écoute les autres !'));
  async function mountOne(mission, card) {
    clear(card);
    if (state.isMissionDone(mission.id)) { const r = el('div'); card.append(r); renderReward(r, mission); return; }
    // Jeux de Charly : un double-clic ou un double-tap ne doit ni sélectionner les images ni les faire glisser.
    if (mission.player === 'charly') { card.classList.add('no-select'); card.addEventListener('dragstart', (e) => e.preventDefault()); }
    const body = el('div');
    const hintsBox = el('div');
    card.append(body, hintsBox);
    try {
      const mod = await import(`../missions/${mission.id}.js`);
      // Charly : un tuto animé se lance avant le jeu (par-dessus la mission), et l'ampoule le relance.
      let tuto = null;
      const openTuto = () => { if (!tuto?.element.isConnected) tuto = mountTutorial(document.body, mission.id); };
      cleanups.push(() => tuto?.close());
      cleanups.push(mountHints(hintsBox, mission, { player, audioPlayer, onTuto: openTuto }));
      const done = (result = {}) => {
        state.completeMission(mission.id);
        clear(card); const r = el('div'); card.append(r); renderReward(r, mission);
        if (result.afterReward) result.afterReward(card);
      };
      // Champs de texte : ce que le joueur a déjà écrit revient après un rechargement (le brouillon part à la réussite).
      const restoreInputs = () => {
        const fields = [...body.querySelectorAll('input[type="text"], input[type="tel"], input:not([type])')];
        const saved = state.draft(mission.id, 'inputs', []);
        fields.forEach((f, i) => {
          if (typeof saved[i] === 'string' && !f.value) f.value = saved[i];
          f.addEventListener('input', () => state.saveDraft(mission.id, 'inputs', fields.map((x) => x.value)));
        });
      };
      const cleanup = mod.mount(body, { mission, state, player, audio: audioPlayer, done,
        askQuit: (target, onContinue) => mountQuitChoice(target, { player, state, onContinue }) });
      if (typeof cleanup === 'function') cleanups.push(cleanup);
      restoreInputs();
      if (mission.player === 'charly') openTuto();
    } catch (err) {
      console.error(`Mission ${mission.id} : chargement impossible`, err);
      clear(body).append(el('p', { class: 'muted' }, 'Cette mission arrive bientôt.'));
    }
  }

  // Missions cachées derrière un verrou :
  //  - substituteFor : mission qui remplace celle d'un joueur parti du jeu (code de l'organisateur) ;
  //  - unlockWord : dossier qui s'ouvre avec le mot-code gagné par un autre joueur (ou avec le code de l'organisateur).
  // (Les appareils ne se parlent pas : un téléphone ne peut pas savoir ce qui s'est passé sur un autre.)
  const isLocked = (mission) => Boolean(mission.substituteFor || mission.unlockWord)
    && !state.isMissionDone(mission.id) && !state.isSubstituteUnlocked(mission.id);
  function lockedCard(mission, card) {
    const message = el('p', { class: 'error', role: 'status' });
    const byWord = Boolean(mission.unlockWord);
    const holder = PLAYERS.find((p) => p.id === (mission.unlockFrom ?? 'lou'))?.firstName ?? 'un autre joueur';
    const input = el('input', { type: byWord ? 'text' : 'tel', inputmode: byWord ? 'text' : 'numeric', maxlength: '12', autocomplete: 'off', autocapitalize: 'off',
      placeholder: byWord ? 'Mot-code' : 'Code de l’organisateur', 'aria-label': byWord ? 'Mot-code' : 'Code de l’organisateur' });
    const accepted = () => (byWord && checkAnswer(input.value, [mission.unlockWord]))
      || (input.value.trim() !== '' && verifyExitCode(input.value, EXIT_CODE));
    clear(card).append(el('div', { class: 'center-block' },
      byWord
        ? el('p', { class: 'muted' }, `Ce dossier est verrouillé. ${holder} connaît le mot-code : demande-le-lui. Si ${holder} a quitté le jeu, demande le code à l’organisateur.`)
        : el('p', { class: 'muted' }, `Si ${PLAYERS.find((p) => p.id === mission.substituteFor)?.firstName ?? 'un autre joueur'} a quitté le jeu, tu as une mission en plus. Demande le code à l’organisateur.`),
      input, message,
      iconButton('ui-yes', byWord ? 'Ouvrir le dossier' : 'Débloquer', () => {
        if (accepted()) { state.unlockSubstitute(mission.id); mountOne(mission, card); }
        else message.textContent = byWord ? 'Ce n’est pas le bon mot-code.' : 'Ce n’est pas le bon code.';
      })));
  }

  for (const mission of list) {
    const card = el('section', { class: 'mission', 'data-mission': mission.id });
    container.append(card);
    if (isLocked(mission)) { lockedCard(mission, card); continue; }
    await mountOne(mission, card);
  }
  return () => cleanups.forEach((fn) => fn());
}
