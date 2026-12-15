// Johan : la berceuse que Pompon fredonne. L'écouter autant de fois qu'il veut, puis la rejouer sur un clavier de 7 notes.
import { el } from '../ui/dom.js';
import { NOTES, KEYBOARD_ORDER } from '../../data/notes.js';
import { LULLABY } from '../../data/ch5.js';
import { melodyToWav } from '../lib/wav.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { done, audio: player }) {
  const guard = createTapGuard(120);
  const msg = feedback();
  const urls = Object.fromEntries(KEYBOARD_ORDER.map((n) => [n, URL.createObjectURL(new Blob([melodyToWav([NOTES[n]], { stepSec: 0.45 })], { type: 'audio/wav' }))]));
  const tune = URL.createObjectURL(new Blob([melodyToWav(LULLABY.map((n) => NOTES[n]), { stepSec: 0.55 })], { type: 'audio/wav' }));
  let typed = []; let finished = false;
  const progress = el('p', { class: 'round-count', role: 'status' });
  const draw = () => { progress.textContent = `Notes jouées : ${typed.length} sur ${LULLABY.length}`; };
  const add = (note) => {
    if (finished || !guard()) return;
    player.play(urls[note]);
    typed = [...typed, note]; draw();
    if (typed.length < LULLABY.length) return;
    if (typed.every((n, i) => n === LULLABY[i])) { finished = true; say(msg, 'C’est la berceuse de Pompon !', true); setTimeout(() => done(), 800); }
    else { typed = []; draw(); say(msg, 'Ce n’est pas tout à fait ça. Réécoute la berceuse et recommence.'); }
  };
  const keys = KEYBOARD_ORDER.map((n) => el('button', { type: 'button', class: 'piano-key', 'data-note': n, 'aria-label': NOTES[n].solfege }, NOTES[n].solfege));
  keys.forEach((k) => k.addEventListener('click', () => add(k.dataset.note)));
  draw();
  root.append(
    el('p', { class: 'intro' }, 'Dans les coulisses, un lutin fredonnait une berceuse. Un témoin l’a enregistrée. Écoute-la autant de fois que tu veux, puis rejoue-la sur le clavier, note après note.'),
    el('button', { type: 'button', class: 'btn primary', onclick: () => player.play(tune) }, 'Écouter la berceuse'),
    progress,
    el('div', { class: 'piano' }, keys),
    el('button', { type: 'button', class: 'btn', onclick: () => { if (finished) return; typed = []; draw(); say(msg, ''); } }, 'Effacer et recommencer'),
    msg);
  return () => { player.stop(); [...Object.values(urls), tune].forEach((u) => URL.revokeObjectURL(u)); };
}
