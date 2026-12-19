// Johan : quatre extraits d'une même mélodie de Noël, à remettre dans l'ordre.
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { NOTES } from '../../data/notes.js';
import { EXTRACTS, EXTRACT_ORDER } from '../../data/ch4.js';
import { mountOrderBoard } from '../ui/order-board.js';
import { isCorrectOrder } from '../lib/ordering.js';
import { melodyToWav } from '../lib/wav.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, state, done, audio: audioPlayer }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const urls = EXTRACTS.map((x) => URL.createObjectURL(new Blob([melodyToWav(x.notes.map((n) => NOTES[n]), { stepSec: 0.3 })], { type: 'audio/wav' })));
  const play = async (i) => {
    const result = await audioPlayer.play(urls[i]);
    if (result === 'blocked') say(msg, 'Le son est bloqué. Touche encore le bouton.');
    else if (result === 'unavailable') say(msg, 'Le son ne démarre pas sur cet appareil.');
    else say(msg, '');
  };
  const listen = el('div', { class: 'note-row-mission' }, EXTRACTS.map((x, i) =>
    el('button', { type: 'button', class: 'btn note-play', 'aria-label': `Écouter l’${x.label.toLowerCase()}`, onclick: () => play(i) },
      el('img', { src: img('ui-play'), alt: '' }), el('span', {}, String(i + 1)))));
  const boardBox = el('div', { class: 'order-board' });
  const board = mountOrderBoard(boardBox, { items: EXTRACTS, emptyText: 'Touche un extrait pour le poser ici.', lineLabel: 'Ma mélodie, du début à la fin',
    initial: state.draft(mission.id, 'order', []), onChange: (o) => state.saveDraft(mission.id, 'order', o) });
  const submit = () => {
    if (!guard()) return;
    const order = board.order();
    if (order.length !== board.count) return say(msg, `Place les ${board.count} extraits, du début à la fin de la mélodie.`);
    if (isCorrectOrder(order, EXTRACT_ORDER)) { say(msg, 'La mélodie est reconstituée !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Pas encore. Réécoute les extraits et cherche le début et la fin de la mélodie.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Une mélodie de Noël a été coupée en quatre extraits, mélangés. Écoute-les, puis remets-les dans l’ordre, du début à la fin.'),
    listen, boardBox,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider ma mélodie'),
    msg);
  return () => { audioPlayer.stop(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
