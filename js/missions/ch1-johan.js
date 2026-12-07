// Johan : écouter une mélodie (« Au clair de la lune ») et désigner la fausse note.
import { el, clear } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './_ui.js';

const HZ = { C4: 261.63, D4: 293.66, E4: 329.63, AB4: 415.3 };
const TUNE = ['C4', 'C4', 'C4', 'D4', 'E4', 'D4', 'C4', 'E4'];
export const WRONG_INDEX = 5;
export const MELODY = TUNE.map((note, i) => (i + 1 === WRONG_INDEX
  ? { note: 'AB4', hz: HZ.AB4, wrong: true } : { note, hz: HZ[note], wrong: false }));

export function playMelody(ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)(), stepSec = 0.5) {
  const t0 = ctx.currentTime + 0.05;
  MELODY.forEach((n, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.value = n.hz;
    gain.gain.setValueAtTime(0.0001, t0 + i * stepSec);
    gain.gain.exponentialRampToValueAtTime(0.4, t0 + i * stepSec + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + i * stepSec + stepSec * 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0 + i * stepSec); osc.stop(t0 + (i + 1) * stepSec);
  });
  return ctx;
}

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  let ctx = null;
  const listen = () => {
    try { ctx ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume?.(); playMelody(ctx); }
    catch { say(msg, 'Le son ne démarre pas. Touche encore.'); }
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
  return () => { try { ctx?.close(); } catch { /* déjà fermé */ } };
}
