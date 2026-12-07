// Lou (8 ans) : décoder le mot de passe écrit avec les signes des lutins, grâce à la clé.
import { el } from '../ui/dom.js';
import { GLYPHS } from '../../data/glyphs.js';
import { glyphEl } from '../ui/glyph.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

const glyphOf = (id) => GLYPHS.find((g) => g.id === id);

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Le mot de passe' });
  const msg = feedback();
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Bravo, c’est le bon mot !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas le bon mot. Regarde bien la clé.');
  };
  const keyTable = el('div', { class: 'glyph-key', 'aria-label': 'La clé des lutins' },
    Object.entries(mission.key).map(([id, letter]) =>
      el('div', { class: 'key-cell' }, glyphEl(glyphOf(id), 40), el('span', { class: 'key-letter' }, letter))));
  const message = el('div', { class: 'glyph-message', 'aria-label': 'Le message des lutins' },
    mission.message.map((id) => el('div', { class: 'msg-cell' }, glyphEl(glyphOf(id), 48))));
  root.append(
    el('p', { class: 'intro' }, 'Un lutin a écrit le mot de passe avec ses signes secrets. Utilise la clé pour retrouver les lettres, puis écris le mot.'),
    el('h3', { class: 'sub-title' }, 'La clé des lutins'), keyTable,
    el('h3', { class: 'sub-title' }, 'Le message'), message,
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
