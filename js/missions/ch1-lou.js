// Lou (8 ans) : remettre trois mots dans l'ordre pour former le mot de passe.
import { el, clear } from '../ui/dom.js';
import { isCorrectOrder } from '../lib/ordering.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  let placed = [];
  const pool = el('div', { class: 'word-row' });
  const line = el('div', { class: 'word-row line', 'aria-label': 'Ta phrase' });
  const msg = feedback();
  const draw = () => {
    clear(pool); clear(line);
    for (const word of mission.scrambled.filter((w) => !placed.includes(w)))
      pool.append(el('button', { type: 'button', class: 'btn word', onclick: () => { placed = [...placed, word]; draw(); } }, word));
    for (const word of placed)
      line.append(el('button', { type: 'button', class: 'btn word placed', onclick: () => { placed = placed.filter((w) => w !== word); draw(); } }, word));
  };
  const check = el('button', { type: 'button', class: 'btn primary', onclick: () => {
    if (!guard()) return;
    if (placed.length < mission.correct.length) return say(msg, 'Il manque des mots.');
    if (isCorrectOrder(placed, mission.correct)) { say(msg, 'Bravo !', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas encore ça. Essaie un autre ordre.');
  } }, 'Valider');
  root.append(
    el('p', { class: 'intro' }, 'Les mots du mot de passe sont mélangés. Touche-les dans le bon ordre pour former une phrase.'),
    pool, line, check, msg);
  draw();
}
