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

// Pourquoi un seul fichier son pour « Écouter » : un téléphone ne laisse lancer un son que pendant un toucher, et charger un son
// par note, au moment de la jouer, la retarde (voire la bloque). La suite entière est donc un seul fichier lancé par le toucher sur
// Écouter ; les pastilles s'allument ensuite au rythme du fichier. Les 4 sons des pastilles sont préchargés pour répondre vite au doigt.
const LEAD_SEC = 0.3;   // silence avant la première note : le temps que le son démarre vraiment
const NOTE_SEC = 0.4;

export function mount(root, { mission, done, audio: audioPlayer }) {
  const guard = createTapGuard(250);
  const msg = feedback();
  const game = createGrowingGame(createGrowingSequence(mission.length));
  const urls = PADS.map((p) => URL.createObjectURL(new Blob([melodyToWav([NOTES[p.note]], { stepSec: NOTE_SEC })], { type: 'audio/wav' })));
  const padSounds = urls.map((u) => { const a = new Audio(u); a.preload = 'auto'; return a; });
  let sequenceUrl = null; let unlocked = false; let disposed = false;
  const counter = el('p', { class: 'round-count', role: 'status' });
  let errors = 0; let playing = false; let heard = false; let finished = false; let timers = [];
  const showRound = () => { counter.textContent = `Manche ${game.round()} sur ${mission.length}`; };
  const buttons = PADS.map((p, i) => el('button', { type: 'button', class: `pad pad-${i}`, 'aria-label': p.label },
    el('span', { 'aria-hidden': 'true' }, p.shape)));
  const flash = (i) => { buttons[i].classList.add('lit'); setTimeout(() => buttons[i].classList.remove('lit'), 350); };
  // Son d'une pastille touchée : élément préchargé (rapide) ; s'il est refusé, on retombe sur le lecteur habituel.
  const sound = (i) => {
    const a = padSounds[i];
    try { a.currentTime = 0; } catch { /* pas encore chargé : on joue quand même */ }
    const started = a.play();
    if (started?.catch) started.catch(() => audioPlayer.play(urls[i]));
  };
  // Sur téléphone, un son n'est « débloqué » que s'il a été lancé pendant un toucher : on lance les 4 sons en sourdine
  // pendant le toucher sur Écouter, pour que les touches suivantes soient jouées sans retard.
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    padSounds.forEach((a) => {
      a.muted = true;
      const started = a.play();
      const restore = () => { a.muted = false; };
      if (started?.then) started.then(() => { a.pause(); a.currentTime = 0; restore(); }).catch(() => { restore(); unlocked = false; });
      else restore();
    });
  };
  const play = async () => {
    if (playing || finished) return;
    playing = true; game.restart(); say(msg, '');
    const sequence = game.current();
    const stepMs = playbackIntervalMs(errors);
    if (sequenceUrl) URL.revokeObjectURL(sequenceUrl);
    sequenceUrl = URL.createObjectURL(new Blob([melodyToWav(sequence.map((pad) => NOTES[PADS[pad].note]),
      { stepSec: stepMs / 1000, noteSec: NOTE_SEC, leadSec: LEAD_SEC })], { type: 'audio/wav' }));
    const started = audioPlayer.play(sequenceUrl);   // lancé tout de suite, pendant le toucher
    unlock();
    const result = await started;
    if (disposed) return;
    if (result !== 'played') { playing = false; say(msg, 'Le son n’a pas démarré. Touche encore Écouter.'); return; }
    // Le son vient de démarrer : on allume chaque pastille en même temps que sa note.
    timers = sequence.map((pad, k) => setTimeout(() => {
      flash(pad);
      if (k === sequence.length - 1) { playing = false; heard = true; }
    }, LEAD_SEC * 1000 + k * stepMs));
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
  return () => {
    disposed = true; timers.forEach(clearTimeout); audioPlayer.stop();
    padSounds.forEach((a) => a.pause());
    [...urls, sequenceUrl].filter(Boolean).forEach((u) => URL.revokeObjectURL(u));
  };
}
