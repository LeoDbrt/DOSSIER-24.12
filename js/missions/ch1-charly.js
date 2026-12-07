// Charly (3 ans) : trouver les deux images identiques. Aucun texte à lire, voix seulement.
import { el } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountAudioButtons } from '../ui/audio.js';

// Aucune carte « étoile » ici : le symbole est la récompense, il ne doit pas être donné avant.
export const DECK = ['candle', 'sled', 'mitten', 'moon', 'candy', 'sled'];
export const isPair = (deck, i, j) => i !== j && deck[i] === deck[j];

export function mount(root, { audio: player, done }) {
  const guard = createTapGuard(400);
  let first = null;
  const voice = el('div', { class: 'voice-row' });
  const grid = el('div', { class: 'pairs-grid' });
  const cards = DECK.map((id, i) => {
    const card = el('button', { type: 'button', class: 'big-card', 'aria-label': 'image' },
      el('img', { src: img(`symbol-${id}`), alt: '' }));
    card.addEventListener('click', () => {
      if (!guard()) return;
      if (first === null) { first = i; card.classList.add('picked'); return; }
      if (isPair(DECK, first, i)) {
        card.classList.add('picked', 'right'); cards[first].classList.add('right');
        setTimeout(() => done(), 700);
      } else {
        cards[first].classList.remove('picked'); first = null;
        card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400);
      }
    });
    return card;
  });
  grid.append(...cards);
  root.append(voice, grid);
  return mountAudioButtons(voice, audio('voice-ch1-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player);
}
