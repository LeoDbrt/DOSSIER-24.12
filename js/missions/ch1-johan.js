// Johan : écouter une mélodie (« Au clair de la lune ») et désigner la fausse note.
import { el, clear } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';
import { melodyToWav } from '../lib/wav.js';
import { feedback, say } from './common.js';

const HZ = { C4: 261.63, D4: 293.66, E4: 329.63, AB4: 415.3 };
const TUNE = ['C4', 'C4', 'C4', 'D4', 'E4', 'D4', 'C4', 'E4'];
export const WRONG_INDEX = 5;
export const MELODY = TUNE.map((note, i) => (i + 1 === WRONG_INDEX
  ? { note: 'AB4', hz: HZ.AB4, wrong: true } : { note, hz: HZ[note], wrong: false }));

export function mount(root, { mission, done, audio: audioPlayer }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  let url = null;
  const listen = async () => {
    url ??= URL.createObjectURL(new Blob([melodyToWav(MELODY)], { type: 'audio/wav' }));
    const result = await audioPlayer.play(url);
    if (result === 'blocked') say(msg, 'Le son est bloqué. Touche encore le bouton.');
    else if (result === 'unavailable') say(msg, 'Le son ne démarre pas sur cet appareil.');
    else say(msg, '');
  };
  const player = el('div', { class: 'voice-row' },
    el('button', { type: 'button', class: 'btn icon-btn audio-btn', 'aria-label': 'Écouter la mélodie', onclick: listen }, el('img', { src: img('ui-play'), alt: '' })),
    el('button', { type: 'button', class: 'btn icon-btn audio-btn', 'aria-label': 'Réécouter', onclick: listen }, el('img', { src: img('ui-replay'), alt: '' })));
  const notes = el('div', { class: 'note-row' });
  for (let i = 1; i <= mission.notes; i++) {
    notes.append(el('button', { type: 'button', class: 'btn note', onclick: () => {
      if (!guard()) return;
      if (String(i) === mission.answers[0]) { say(msg, 'Bien entendu !', true); setTimeout(() => done(), 700); }
      else say(msg, `La note ${i} est juste. Réécoute.`);
    } }, String(i)));
  }
  root.append(
    el('p', { class: 'intro' }, 'Écoute la mélodie : une des 8 notes est fausse. Touche son numéro.'),
    player, notes, msg);
  return () => { audioPlayer.stop(); if (url) URL.revokeObjectURL(url); };
}
