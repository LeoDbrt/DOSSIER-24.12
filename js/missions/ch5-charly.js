// Charly (voix, sans texte) : le drapeau de la scène porte un dessin. Toucher le même dessin parmi trois images.
import { el } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountAudioButtons } from '../ui/audio.js';

export function mount(root, { mission, audio: player, done }) {
  const guard = createTapGuard(400);
  const voice = el('div', { class: 'voice-row' });
  const cleanups = [];
  const grid = el('div', { class: 'pairs-grid' });
  const cards = mission.choices.map((id) => {
    const card = el('button', { type: 'button', class: 'big-card', 'aria-label': 'image' }, el('img', { src: img(`symbol-${id}`), alt: '' }));
    card.addEventListener('click', () => {
      if (!guard()) return;
      if (id === mission.correct) {
        card.classList.add('right');
        setTimeout(() => done({ afterReward: (box) => {
          box.classList.add('party');
          const found = el('div', { class: 'voice-row' });
          box.append(found);
          cleanups.push(mountAudioButtons(found, audio('voice-ch5-charly-found'), { play: 'Écouter', replay: 'Réécouter' }, player));
        } }), 700);
      } else { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400); }
    });
    return card;
  });
  grid.append(...cards);
  root.append(voice, el('figure', { class: 'scene-fig' }, el('img', { class: 'hideout', src: img('scene-stage-flag'), alt: 'Le drapeau de la scène' })), grid);
  cleanups.push(mountAudioButtons(voice, audio('voice-ch5-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player));
  return () => cleanups.forEach((fn) => typeof fn === 'function' && fn());
}
