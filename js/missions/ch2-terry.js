// Terry : le registre bugue, des caractères parasites cachent l'heure de la modification manuelle.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const input = el('input', { type: 'text', inputmode: 'numeric', class: 'answer', autocomplete: 'off', 'aria-label': 'L’heure de la modification' });
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Le registre a été modifié à cette heure-là !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas l’heure de la modification manuelle. Relis les lignes du registre.');
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  root.append(
    el('p', { class: 'intro' }, 'Le registre des lutins bugue : des caractères parasites se glissent partout. Retrouve l’heure à laquelle quelqu’un l’a modifié à la main (seulement les heures pleines, par exemple 8).'),
    el('pre', { class: 'glitch-lines', 'aria-label': 'Texte du registre' }, mission.lines.join('\n')),
    el('label', { class: 'field' }, 'Heure de la modification :', input),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
}
