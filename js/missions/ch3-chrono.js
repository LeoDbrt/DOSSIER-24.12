// Terry, Céline et Johan : le planning du Pôle Nord est déchiré. Une bande de papier de l'enveloppe donne des écarts de temps,
// à partir de l'heure écrite sur la page : retrouver dans quel ordre les événements se sont passés.
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { TIMELINES, STRIPS } from '../../data/ch3.js';
import { mountOrderBoard } from '../ui/order-board.js';
import { isCorrectOrder } from '../lib/ordering.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, state, done }) {
  const t = TIMELINES[mission.timeline];
  const strip = STRIPS.find((s) => s.player === mission.timeline);
  const guard = createTapGuard(400);
  const msg = feedback();
  const boardBox = el('div', { class: 'order-board' });
  const board = mountOrderBoard(boardBox, { items: t.events, initial: state.draft(mission.id, 'order', []), onChange: (o) => state.saveDraft(mission.id, 'order', o) });
  const given = t.clues.find((c) => c.given);
  const submit = () => {
    if (!guard()) return;
    const order = board.order();
    if (order.length !== board.count) return say(msg, `Place les ${board.count} événements, du plus tôt au plus tard.`);
    if (isCorrectOrder(order, t.order)) { say(msg, 'Chronologie reconstituée !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Pas encore. Calcule l’heure de chaque événement avec les écarts de ta bande, puis range-les.');
  };
  root.append(
    el('p', { class: 'intro' }, `Le planning du Pôle Nord a été déchiré. Retrouve dans quel ordre se sont passés ces événements à ${t.place}.`),
    el('div', { class: 'strip-find' },
      el('img', { src: img(`symbol-${t.mark}`), alt: '' }),
      el('p', {}, strip.inBoot
        ? 'Ta bande de papier porte ce symbole. Elle n’est pas dans l’enveloppe : elle est cachée dans la botte du lutin. Charly (ou Terry) doit d’abord la trouver.'
        : 'Cherche dans l’enveloppe la bande de papier marquée de ce symbole. Ses lignes relient les événements par des écarts de temps.')),
    el('p', { class: 'given' }, el('strong', {}, 'Point de départ : '), given.text),
    boardBox,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider ma chronologie'),
    msg);
}
