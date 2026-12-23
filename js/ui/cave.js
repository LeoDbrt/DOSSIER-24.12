// Écran final « L'atelier secret » : s'ouvre depuis n'importe quel téléphone, une fois la porte déverrouillée (voir cave-lock.js).
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { CAVE } from '../../data/ch6.js';

export function mountCave(app, { state } = {}) {
  clear(app).append(el('section', { class: 'screen cave' },
    el('h1', {}, CAVE.title),
    el('img', { class: 'cave-banner', src: img('scene-workshop'), alt: '' }),
    el('p', { class: 'cave-welcome' }, CAVE.welcome),
    el('p', { class: 'cave-goodbye' }, CAVE.goodbye)));
  state?.completeMission?.('cave-open');
}
