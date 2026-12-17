// Interface commune des énigmes finales (chapitre 6) : consigne, indices à croiser, cartes à ordonner, validation.
// Un fichier de mission fait juste le lien avec son joueur ; tout le contenu est dans data/ch6.js.
import { el } from '../ui/dom.js';
import { FINALS } from '../../data/ch6.js';
import { mountOrderBoard } from '../ui/order-board.js';
import { isSolution } from '../lib/sequence.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mountSequence(root, { done }, who) {
  const f = FINALS[who];
  const ids = f.items.map((i) => i.id);
  const guard = createTapGuard(400);
  const msg = feedback();
  const boardBox = el('div', { class: 'order-board' });
  const board = mountOrderBoard(boardBox, { items: f.items, emptyText: 'Touche une étape pour la poser ici.', lineLabel: 'Mon ordre, de la première à la dernière étape' });
  const submit = () => {
    if (!guard()) return;
    const order = board.order();
    if (order.length !== board.count) return say(msg, `Place les ${board.count} étapes, de la première à la dernière.`);
    if (isSolution(order, ids, f.clues)) { say(msg, 'C’est le bon ordre !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Pas encore : un indice n’est pas respecté. Relis-les un par un.');
  };
  root.append(
    el('p', { class: 'intro' }, f.intro),
    el('h3', { class: 'clue-title' }, 'Les indices'),
    el('ul', { class: 'clues' }, f.clues.map((c) => el('li', {}, c.text))),
    boardBox,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider mon ordre'),
    msg);
  return () => {};
}
