// Lou : le studio pop envoie une suite de notes qui s'allonge d'une note à chaque manche.
import { el } from '../ui/dom.js';
import { NOTES } from '../../data/notes.js';
import { createGrowingSequence, createGrowingGame, playbackIntervalMs } from '../lib/simon.js';
import { melodyToWav } from '../lib/wav.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

// Une forme et une couleur par pastille : on ne dépend pas de la couleur seule.
const PADS = [{ label: 'rond', shape: '●', note: 'C' }, { label: 'carré', shape: '■', note: 'E' },
              { label: 'triangle', shape: '▲', note: 'G' }, { label: 'losange', shape: '◆', note: 'B' }];

export function mount(root, { mission, done, audio: audioPlayer }) {
  const guard = createTapGuard(250);
  const msg = feedback();
  const game = createGrowingGame(createGrowingSequence(mission.length));
  const urls = PADS.map((p) => URL.createObjectURL(new Blob([melodyToWav([NOTES[p.note]], { stepSec: 0.4 })], { type: 'audio/wav' })));
  const counter = el('p', { class: 'round-count', role: 'status' });
  let errors = 0; let playing = false; let heard = false; let finished = false; let timers = [];
  const showRound = () => { counter.textContent = `Manche ${game.round()} sur ${mission.length}`; };
  const buttons = PADS.map((p, i) => el('button', { type: 'button', class: `pad pad-${i}`, 'aria-label': p.label },
    el('span', { 'aria-hidden': 'true' }, p.shape)));
  const flash = (i) => { buttons[i].classList.add('lit'); setTimeout(() => buttons[i].classList.remove('lit'), 350); };
  const sound = (i) => audioPlayer.play(urls[i]);
  const play = () => {
    if (playing || finished) return;
    playing = true; game.restart(); say(msg, '');
    const sequence = game.current();
    timers = sequence.map((pad, k) => setTimeout(() => {
      flash(pad); sound(pad);
      if (k === sequence.length - 1) { playing = false; heard = true; }
    }, 400 + k * playbackIntervalMs(errors)));
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (playing || finished || !guard()) return;
    if (!heard) return say(msg, 'Touche d’abord Écouter.');
    flash(i); sound(i);
    const result = game.tap(i);
    if (result === 'wrong') { errors += 1; say(msg, 'Presque ! Touche Écouter pour réentendre cette manche.'); }
    else if (result === 'round') { errors = 0; heard = false; showRound(); say(msg, 'Bravo ! Touche Écouter pour la suite.', true); }
    else if (result === 'complete') { finished = true; say(msg, 'Bravo, tu as tout retenu !', true); timers.push(setTimeout(() => done(), 900)); }
  }));
  showRound();
  root.append(
    el('p', { class: 'intro' }, 'Le studio pop envoie un message en musique. Écoute, puis refais la même suite. Elle s’allonge à chaque manche !'),
    counter,
    el('button', { type: 'button', class: 'btn primary', onclick: play }, 'Écouter'),
    el('div', { class: 'pad-grid' }, buttons), msg);
  return () => { timers.forEach(clearTimeout); audioPlayer.stop(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
