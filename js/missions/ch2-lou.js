// Lou : le studio pop envoie un rythme de 3 notes sur 4 pastilles, à refaire dans le même ordre.
import { el } from '../ui/dom.js';
import { NOTES } from '../../data/notes.js';
import { createSequence, checkTaps, playbackIntervalMs } from '../lib/simon.js';
import { melodyToWav } from '../lib/wav.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

// Une forme et une couleur par pastille : on ne dépend pas de la couleur seule.
const PADS = [{ label: 'rond', shape: '●', note: 'C' }, { label: 'carré', shape: '■', note: 'E' },
              { label: 'triangle', shape: '▲', note: 'G' }, { label: 'losange', shape: '◆', note: 'B' }];

export function mount(root, { mission, done, audio: audioPlayer }) {
  const guard = createTapGuard(250);
  const msg = feedback();
  const sequence = createSequence(mission.round);
  const urls = PADS.map((p) => URL.createObjectURL(new Blob([melodyToWav([NOTES[p.note]], { stepSec: 0.4 })], { type: 'audio/wav' })));
  let taps = []; let errors = 0; let playing = false; const timers = [];
  const buttons = PADS.map((p, i) => el('button', { type: 'button', class: `pad pad-${i}`, 'aria-label': p.label },
    el('span', { 'aria-hidden': 'true' }, p.shape)));
  const flash = (i) => { buttons[i].classList.add('lit'); setTimeout(() => buttons[i].classList.remove('lit'), 350); };
  const sound = (i) => audioPlayer.play(urls[i]);
  const play = () => {
    if (playing) return; playing = true; taps = []; say(msg, '');
    sequence.forEach((pad, k) => timers.push(setTimeout(() => { flash(pad); sound(pad); if (k === sequence.length - 1) playing = false; }, 400 + k * playbackIntervalMs(errors))));
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (playing || !guard()) return;
    flash(i); sound(i); taps = [...taps, i];
    const state = checkTaps(sequence, taps);
    if (state === 'wrong') { errors += 1; taps = []; say(msg, 'Ce n’est pas le bon rythme. Touche Écouter et réessaie.'); }
    else if (state === 'complete') { say(msg, 'Bravo, c’est le bon rythme !', true); setTimeout(() => done(), 700); }
  }));
  root.append(
    el('p', { class: 'intro' }, 'Le studio pop envoie un message en musique. Écoute le rythme (3 notes), puis refais-le avec les pastilles.'),
    el('button', { type: 'button', class: 'btn primary', onclick: play }, 'Écouter'),
    el('div', { class: 'pad-grid' }, buttons), msg);
  return () => { timers.forEach(clearTimeout); audioPlayer.stop(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
