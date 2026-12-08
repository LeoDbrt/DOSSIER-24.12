// Charly (3 ans) : moment de héros. Trouver l'image qui va avec la grande ombre, puis voir où est caché le cadeau.
import { el } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountAudioButtons } from '../ui/audio.js';

export function mount(root, { mission, audio: player, done, askQuit }) {
  const guard = createTapGuard(400);
  const voice = el('div', { class: 'voice-row' });
  const grid = el('div', { class: 'pairs-grid' });
  const shadow = el('div', { class: 'shadow-box' }, el('img', { src: img(`symbol-${mission.correct}`), alt: '' }));
  const cards = mission.choices.map((id) => {
    const card = el('button', { type: 'button', class: 'big-card', 'aria-label': 'image' }, el('img', { src: img(`symbol-${id}`), alt: '' }));
    card.addEventListener('click', () => {
      if (!guard()) return;
      if (id === mission.correct) {
        card.classList.add('right');
        shadow.classList.add('found');
        setTimeout(() => done({ afterReward: (card2) => {
          card2.classList.add('party');
          const giftVoice = el('div', { class: 'voice-row' });
          const choice = el('div');
          card2.append(giftVoice, choice);
          mountAudioButtons(giftVoice, audio('voice-ch2-charly-gift'), { play: 'Écouter', replay: 'Réécouter' }, player);
          askQuit(choice, () => { choice.replaceChildren(el('p', { class: 'muted' }, 'Super, on continue !')); });
        } }), 700);
      } else { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400); }
    });
    return card;
  });
  grid.append(...cards);
  root.append(voice, shadow, grid);
  return mountAudioButtons(voice, audio('voice-ch2-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player);
}
