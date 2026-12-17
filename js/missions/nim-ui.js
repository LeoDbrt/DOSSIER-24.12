// Énigme finale de Johan : le jeu des savonnettes (Nim) contre Pompon. Gagner donne la cachette du cadeau (salle de bain).
import { el, clear } from '../ui/dom.js';
import { FINALS, NIM } from '../../data/ch6.js';
import { pomponMove } from '../lib/nim.js';
import { feedback, say } from './common.js';

export function mountNim(root, { done }, rng = Math.random) {
  let left = NIM.start;
  let busy = false;
  let log = [];
  const timers = [];
  const msg = feedback();
  const info = (text) => { msg.textContent = text; msg.className = 'feedback'; };
  const stack = el('div', { class: 'nim-stack', 'aria-hidden': 'true' });
  const count = el('p', { class: 'nim-count', 'aria-live': 'polite' });
  const buttons = el('div', { class: 'nim-actions' });
  const history = el('ol', { class: 'nim-log' });

  const draw = () => {
    clear(stack); clear(buttons); clear(history);
    for (let k = 0; k < NIM.start; k++) stack.append(el('i', { class: `soap${k < left ? '' : ' gone'}` }));
    count.textContent = left === 1 ? 'Il reste 1 savonnette.' : `Il reste ${left} savonnettes.`;
    for (let n = 1; n <= NIM.max; n++) buttons.append(el('button', { type: 'button', class: 'btn primary nim-take', disabled: busy || n > left, onclick: () => take(n) }, `Prendre ${n}`));
    log.forEach((l) => history.append(el('li', {}, l)));
  };
  const restart = () => { left = NIM.start; log = []; busy = false; draw(); };

  function take(n) {
    if (busy || n > left) return;
    left -= n;
    if (left === 0) { log.push(`Toi : ${n} (la dernière)`); say(msg, NIM.lose); draw(); busy = true; timers.push(setTimeout(restart, 2200)); return; }
    if (left === 1) { log.push(`Toi : ${n}`, 'Pompon : la dernière'); busy = true; say(msg, NIM.win, true); draw(); timers.push(setTimeout(() => done(), 1200)); return; }
    busy = true; info('Pompon réfléchit…'); log.push(`Toi : ${n}`); draw();
    timers.push(setTimeout(() => {
      const m = pomponMove(left, rng, NIM.max);
      left -= m; log[log.length - 1] += `, Pompon : ${m}`; busy = false; info(`Pompon en prend ${m}.`); draw();
    }, 700));
  }

  root.append(el('p', { class: 'intro' }, FINALS.johan.intro), stack, count, buttons, msg, history);
  draw();
  return () => timers.forEach(clearTimeout);
}
