// Lou : la piste de bottes. Chaque empreinte pointe vers la suivante. Une seule piste arrive à la porte des serveurs : d'où part-elle ?
import { el } from '../ui/dom.js';
import { TRAIL } from '../../data/ch5.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

const ROTATE = { '>': 90, v: 180, '<': 270, '^': 0 };
const SHORT = { scene: 'Scène', brigade: 'Brigade', studio: 'Studio', ecurie: 'Écurie' };

export function mount(root, { done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const startAt = (x, y) => Object.entries(TRAIL.starts).find(([, s]) => s.x === x && s.y === y)?.[0];
  const cells = TRAIL.grid.flatMap((row, y) => [...row].map((ch, x) => {
    const id = startAt(x, y);
    const mark = ch === 'X' ? el('span', { class: 'trail-door' }, 'Porte')
      : ch === 'o' ? el('span', { class: 'trail-stone', 'aria-label': 'La piste s’arrête' })
      : ch in ROTATE ? el('span', { class: 'trail-step', style: `transform: rotate(${ROTATE[ch]}deg)`, 'aria-hidden': 'true' }, '▲') : null;
    if (!id) return el('div', { class: `trail-cell${ch === '.' ? ' empty' : ''}` }, mark);
    const btn = el('button', { type: 'button', class: 'trail-cell trail-start', 'data-start': id, 'aria-label': TRAIL.labels[id] }, mark, el('small', {}, SHORT[id]));
    btn.addEventListener('click', () => {
      if (!guard()) return;
      if (id === TRAIL.answer) { btn.classList.add('right'); say(msg, 'Oui ! C’est la piste qui arrive à la porte.', true); setTimeout(() => done(), 700); }
      else { btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400); say(msg, `La piste qui part de « ${TRAIL.labels[id].toLowerCase()} » n’arrive pas à la porte. Essaie un autre lieu.`); }
    });
    return btn;
  }));
  root.append(
    el('p', { class: 'intro' }, 'Des empreintes de bottes mènent à la porte de la salle des serveurs. Sur la carte des traces, chaque empreinte pointe vers la suivante. Quatre pistes partent de lieux différents, mais une seule arrive à la porte.'),
    el('p', {}, 'Suis les flèches avec ton doigt, puis touche le lieu d’où part la bonne piste.'),
    el('div', { class: 'trail', style: `--cols: ${TRAIL.grid[0].length}` }, cells),
    msg);
}
