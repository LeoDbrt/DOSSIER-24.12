// Charly (voix, sans texte) : le lutin cherche les étoiles cachées parmi les images. Terry fait la même mission en texte si Charly a quitté.
import { el } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { ASSISTANT } from '../../data/ch4.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountAudioButtons } from '../ui/audio.js';

export function mount(root, { mission, audio: player, done }) {
  const voiceMode = mission.player === 'charly';
  const guard = createTapGuard(300);
  const voice = el('div', { class: 'voice-row' });
  const grid = el('div', { class: 'pairs-grid' });
  let found = 0;
  const cards = ASSISTANT.grid.map((id) => {
    const card = el('button', { type: 'button', class: 'big-card', 'aria-label': 'image' }, el('img', { src: img(`symbol-${id}`), alt: '' }));
    card.addEventListener('click', () => {
      if (!guard() || card.classList.contains('right')) return;
      if (id === ASSISTANT.target) {
        card.classList.add('right'); found += 1;
        if (found === ASSISTANT.count) setTimeout(() => done(), 700);
      } else { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400); }
    });
    return card;
  });
  grid.append(...cards);
  if (voiceMode) root.append(voice, grid);
  else root.append(el('p', { class: 'intro' }, `Mission de Charly : s’il a quitté le jeu, elle est pour toi. Le lutin cherche les ${ASSISTANT.count} étoiles cachées parmi les images. Touche-les.`), grid);
  return voiceMode ? mountAudioButtons(voice, audio('voice-ch4-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player) : undefined;
}
