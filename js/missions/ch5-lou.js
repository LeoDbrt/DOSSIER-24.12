// Lou : la piste de bottes. Cinq pistes (lettres A à E) ; la bonne arrive à la porte des serveurs ET passe par la flaque de peinture.
import { el } from '../ui/dom.js';
import { TRAIL } from '../../data/ch5.js';
import { judgeTrail } from '../lib/trail.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

const ROTATE = { '>': 90, v: 180, '<': 270, '^': 0 };

export function mount(root, { done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const startAt = (x, y) => Object.entries(TRAIL.starts).find(([, s]) => s.x === x && s.y === y)?.[0];
  const isMark = (x, y) => TRAIL.marks.some((m) => m.x === x && m.y === y);
  const cells = TRAIL.grid.flatMap((row, y) => [...row].map((ch, x) => {
    const id = startAt(x, y);
    const mark = ch === 'X' ? el('span', { class: 'trail-door' }, 'Porte')
      : ch === 'o' ? el('span', { class: 'trail-stone', 'aria-label': 'La piste s’arrête' })
      : ch in ROTATE ? el('span', { class: 'trail-step', style: `transform: rotate(${ROTATE[ch]}deg)`, 'aria-hidden': 'true' }, '▲') : null;
    const paint = isMark(x, y) ? el('span', { class: 'trail-paint', 'aria-label': 'Flaque de peinture' }) : null;
    if (!id) return el('div', { class: `trail-cell${ch === '.' ? ' empty' : ''}` }, paint, mark);
    const btn = el('button', { type: 'button', class: 'trail-cell trail-start', 'data-start': id, 'aria-label': `Piste ${id}` }, paint, mark, el('small', {}, id));
    btn.addEventListener('click', () => {
      if (!guard()) return;
      const { reaches, paint: crosses } = judgeTrail(TRAIL.grid, TRAIL.starts[id], TRAIL.marks);
      if (id === TRAIL.answer) { btn.classList.add('right'); say(msg, `Oui ! La piste ${id} part de ${TRAIL.place.toLowerCase()}.`, true); setTimeout(() => done(), 800); return; }
      btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400);
      say(msg, reaches && !crosses ? `La piste ${id} arrive à la porte, mais elle ne passe pas par la flaque de peinture.`
        : `La piste ${id} n’arrive pas à la porte.`);
    });
    return btn;
  }));
  root.append(
    el('p', { class: 'intro' }, 'Des bottes pleines de peinture ont laissé des empreintes : la scène des lutins vient d’être repeinte, et une flaque est restée sur la carte des traces. Chaque empreinte pointe vers la suivante.'),
    el('p', {}, 'Cinq pistes, de A à E, partent de lieux qu’on ne connaît pas. Celle du coupable arrive à la porte des serveurs et passe par la flaque. Suis les flèches avec ton doigt, puis touche la lettre de départ.'),
    el('div', { class: 'trail', style: `--cols: ${TRAIL.grid[0].length}` }, cells),
    msg);
}
