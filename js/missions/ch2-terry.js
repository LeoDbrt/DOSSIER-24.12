// Terry : retrouver dans le journal l'heure réelle de la modification faite à la main.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const input = el('input', { type: 'text', inputmode: 'numeric', class: 'answer', autocomplete: 'off', 'aria-label': 'L’heure réelle de la modification' });
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Le registre a bien été modifié à cette heure-là !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas la bonne heure.');
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  root.append(
    el('p', { class: 'intro' }, 'Le registre des lutins bugue. Quelqu’un l’a modifié. À quelle heure a-t-il été modifié ?'),
    el('div', { class: 'glitch-lines', 'aria-label': 'Journal du registre' }, mission.lines.map((line) => el('div', { class: 'log-line' }, line))),
    el('p', { class: 'hint' }, mission.note),
    el('label', { class: 'field' }, 'Heure réelle (le nombre d’heures seulement) :', input),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
}
