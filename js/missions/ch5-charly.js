// Charly (3 ans, voix, sans texte) : attraper des cadeaux fantômes qui flottent. Le dernier révèle le dessin du drapeau.
import { el } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { NOTES } from '../../data/notes.js';
import { GHOSTS } from '../../data/ch5.js';
import { melodyToWav } from '../lib/wav.js';
import { mountAudioButtons } from '../ui/audio.js';

// Positions de départ (en %) et rythme de chaque fantôme : ils flottent doucement, sans jamais sortir du champ.
const SPOTS = [[8, 10, 0], [62, 6, 1.1], [34, 38, 2.2], [6, 62, 0.6], [60, 58, 1.7]];
const POP_NOTES = ['C', 'D', 'E', 'G', 'A'];

export function mount(root, { audio: player, done }) {
  const cleanups = [];
  const voice = el('div', { class: 'voice-row' });
  const stars = el('div', { class: 'ghost-stars', 'aria-hidden': 'true' }, Array.from({ length: GHOSTS.count }, () => el('span', { class: 'ghost-star' })));
  const field = el('div', { class: 'ghost-field' });
  const urls = POP_NOTES.map((n) => URL.createObjectURL(new Blob([melodyToWav([NOTES[n]], { stepSec: 0.25 })], { type: 'audio/wav' })));
  let caught = 0;
  const finish = () => {
    field.classList.add('revealed');
    field.append(el('img', { class: 'ghost-flag', src: img('scene-stage-flag'), alt: '' }));
    setTimeout(() => done({ afterReward: (box) => {
      box.classList.add('party');
      const found = el('div', { class: 'voice-row' });
      box.append(found);
      cleanups.push(mountAudioButtons(found, audio('voice-ch5-charly-found'), { play: 'Écouter', replay: 'Réécouter' }, player));
    } }), 1600);
  };
  SPOTS.slice(0, GHOSTS.count).forEach(([x, y, delay], i) => {
    const ghost = el('button', { type: 'button', class: 'ghost', 'aria-label': 'cadeau fantôme', style: `left:${x}%;top:${y}%;animation-delay:${delay}s` },
      el('img', { src: img('symbol-gift'), alt: '' }));
    ghost.addEventListener('click', () => {
      if (ghost.disabled) return;
      ghost.disabled = true; ghost.classList.add('pop');
      player.play(urls[i % urls.length]);
      stars.children[caught]?.classList.add('on');
      caught += 1;
      if (caught >= GHOSTS.count) finish();
    });
    field.append(ghost);
  });
  root.append(voice, stars, field);
  cleanups.push(mountAudioButtons(voice, audio('voice-ch5-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player));
  return () => { cleanups.forEach((fn) => typeof fn === 'function' && fn()); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
