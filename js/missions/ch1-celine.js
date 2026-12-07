// Céline : repérer, dans la lettre du Père Noël, le détail qui n'a rien à faire au Pôle Nord.
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { isInsideHotspot, toContentPoint } from '../lib/hotspot.js';
import { createTapGuard } from '../lib/tapguard.js';
import { MISSIONS } from '../../data/missions.js';
import { feedback, say } from './common.js';

export const LETTER_ASPECT = 400 / 300; // proportions du dessin assets/img/scenes/letter.svg
export const LETTER_HOTSPOT = MISSIONS.find((m) => m.id === 'ch1-celine').hotspot;

export function mount(root, { done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const picture = el('img', { src: img('scene-letter'), alt: 'La lettre du Père Noël', class: 'scene' });
  const frame = el('div', { class: 'scene-frame' }, picture);
  frame.addEventListener('click', (e) => {
    if (!guard()) return;
    const p = toContentPoint({ x: e.clientX, y: e.clientY }, picture.getBoundingClientRect(), LETTER_ASPECT);
    if (isInsideHotspot(p, LETTER_HOTSPOT)) { say(msg, 'Tu l’as trouvé !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas là. Regarde encore.');
  });
  root.append(
    el('p', { class: 'intro' }, 'Voici la lettre du Père Noël. Un détail ne devrait pas se trouver au Pôle Nord. Touche-le.'),
    frame, msg);
}
