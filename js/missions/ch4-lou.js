// Lou : jeu façon Simon. Trois manches (3, 4 puis 5 notes). Une erreur fait rejouer la même manche, sans rien perdre.
// Sa réussite donne le mot-code qui ouvre les dossiers des autres, puis son cadeau (voir mission-host).
import { el } from '../ui/dom.js';
import { NOTES } from '../../data/notes.js';
import { createRoundSequences, createRoundsGame, playbackIntervalMs } from '../lib/simon.js';
import { melodyToWav } from '../lib/wav.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

// Une forme et une couleur par pastille : on ne dépend pas de la couleur seule.
const PADS = [{ label: 'rond', shape: '●', note: 'C' }, { label: 'carré', shape: '■', note: 'E' },
              { label: 'triangle', shape: '▲', note: 'G' }, { label: 'losange', shape: '◆', note: 'B' }];

export function mount(root, { done, audio: audioPlayer, askQuit }) {
  const guard = createTapGuard(250);
  const msg = feedback();
  const game = createRoundsGame(createRoundSequences());
  const urls = PADS.map((p) => URL.createObjectURL(new Blob([melodyToWav([NOTES[p.note]], { stepSec: 0.4 })], { type: 'audio/wav' })));
  const counter = el('p', { class: 'round-count', role: 'status' });
  let errors = 0; let playing = false; let heard = false; let finished = false; let timers = [];
  const showRound = () => { counter.textContent = `Manche ${game.round()} sur ${game.rounds()}`; };
  const buttons = PADS.map((p, i) => el('button', { type: 'button', class: `pad pad-${i}`, 'aria-label': p.label }, el('span', { 'aria-hidden': 'true' }, p.shape)));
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
    else if (result === 'round') { errors = 0; heard = false; showRound(); say(msg, 'Bravo ! Touche Écouter pour la manche suivante.', true); }
    else if (result === 'complete') {
      finished = true; say(msg, 'Bravo, tu as tout retenu !', true);
      timers.push(setTimeout(() => done({ afterReward: (card) => {
        card.classList.add('party');
        const choice = el('div');
        card.append(choice);
        askQuit(choice, () => { choice.replaceChildren(el('p', { class: 'muted' }, 'Super, on continue !')); });
      } }), 900));
    }
  }));
  showRound();
  root.append(
    el('p', { class: 'intro' }, 'Le lutin des archives garde un secret en musique. Écoute la suite de notes, puis refais-la dans le même ordre. Il y a trois manches, de plus en plus longues !'),
    counter,
    el('button', { type: 'button', class: 'btn primary', onclick: play }, 'Écouter'),
    el('div', { class: 'pad-grid' }, buttons), msg);
  return () => { timers.forEach(clearTimeout); audioPlayer.stop(); urls.forEach((u) => URL.revokeObjectURL(u)); };
}
