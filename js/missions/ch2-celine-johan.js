// Céline et Johan : avec l'heure donnée par Terry, trouver quel lutin a un alibi solide parmi leurs témoignages.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { isSymbolSet } from '../lib/symbols.js';
import { solidAlibis } from '../lib/alibis.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const selected = new Set();
  const hour = el('input', { type: 'text', inputmode: 'numeric', class: 'answer', autocomplete: 'off', 'aria-label': 'Heure de la modification' });
  const cards = mission.testimonies.map((t) => {
    const btn = el('button', { type: 'button', class: 'letter-line', 'aria-pressed': 'false' },
      el('span', { class: 'line-no' }, t.name), el('span', {}, `« ${t.text} »`));
    btn.addEventListener('click', () => {
      if (selected.has(t.id)) selected.delete(t.id); else selected.add(t.id);
      btn.setAttribute('aria-pressed', String(selected.has(t.id)));
      btn.classList.toggle('flagged', selected.has(t.id));
    });
    return btn;
  });
  const submit = () => {
    if (!guard()) return;
    if (!checkAnswer(hour.value, mission.hourAnswers)) return say(msg, 'Entre d’abord l’heure de la modification du registre. Terry la connaît.');
    const expected = solidAlibis(mission.testimonies, 22);
    if (isSymbolSet([...selected], expected)) { say(msg, 'Cet alibi est solide : ce lutin ne peut pas être le coupable !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas ça. Un alibi solide couvre l’heure ET a un témoin.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Voici des témoignages de lutins. Un alibi est solide s’il couvre l’heure de la modification du registre et si quelqu’un peut le confirmer. Touche le lutin dont l’alibi est solide.'),
    el('label', { class: 'field' }, 'Heure de la modification :', hour),
    el('div', { class: 'letter' }, cards),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
}
