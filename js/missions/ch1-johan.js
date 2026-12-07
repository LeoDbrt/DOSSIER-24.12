// Johan : un mot est caché dans 6 notes. Chaque note est une lettre ; il les compare au clavier de référence.
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { NOTES, KEYBOARD_ORDER } from '../../data/notes.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { melodyToWav } from '../lib/wav.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done, audio: audioPlayer }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const urls = new Map();
  const urlFor = (key, notes, stepSec) => {
    if (!urls.has(key)) urls.set(key, URL.createObjectURL(new Blob([melodyToWav(notes.map((n) => NOTES[n]), { stepSec })], { type: 'audio/wav' })));
    return urls.get(key);
  };
  const play = async (url) => {
    const result = await audioPlayer.play(url);
    if (result === 'blocked') say(msg, 'Le son est bloqué. Touche encore le bouton.');
    else if (result === 'unavailable') say(msg, 'Le son ne démarre pas sur cet appareil.');
    else say(msg, '');
  };
  const playNote = (letter) => play(urlFor(`n-${letter}`, [letter], 1.0));

  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Le mot caché' });
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Le mot était caché dans la mélodie !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas le bon mot. Réécoute les notes et compare-les au clavier.');
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  const melodyRow = el('div', { class: 'note-row-mission' }, mission.notes.map((letter, i) =>
    el('button', { type: 'button', class: 'btn note-play', 'aria-label': `Écouter la note ${i + 1}`, onclick: () => playNote(letter) },
      el('img', { src: img('ui-play'), alt: '' }), el('span', {}, String(i + 1)))));
  const keyboard = el('div', { class: 'ref-keyboard', 'aria-label': 'Clavier de référence' }, KEYBOARD_ORDER.map((letter) =>
    el('button', { type: 'button', class: 'btn ref-key', onclick: () => playNote(letter) },
      el('span', { class: 'ref-letter' }, letter), el('span', { class: 'ref-solfege' }, NOTES[letter].solfege))));

  root.append(
    el('p', { class: 'intro' }, 'Un mot est caché dans cette mélodie de 6 notes : chaque note est une lettre. Écoute chaque note et retrouve-la sur le clavier de référence.'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel : les lettres des notes'),
      el('p', {}, 'En notation anglo-saxonne, chaque note a une lettre : A = la, B = si, C = do, D = ré, E = mi, F = fa, G = sol.'),
      el('p', {}, 'Joue une note du message, puis joue les touches du clavier jusqu’à entendre exactement la même.')),
    el('h3', { class: 'sub-title' }, 'La mélodie'), melodyRow,
    el('h3', { class: 'sub-title' }, 'Clavier de référence'), keyboard,
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  return () => { audioPlayer.stop(); for (const u of urls.values()) URL.revokeObjectURL(u); };
}
