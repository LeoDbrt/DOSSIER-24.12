// Céline et Johan : en croisant leurs témoignages et l'heure de Terry, trouver le lutin qui a un alibi solide.
import { el } from '../ui/dom.js';
import { PLAYERS } from '../../data/players.js';
import { checkAnswer } from '../lib/codes.js';
import { isSymbolSet } from '../lib/symbols.js';
import { solidAlibis } from '../lib/alibis.js';
import { createTapGuard } from '../lib/tapguard.js';
import { MODIFICATION_HOUR } from '../../data/config.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const selected = new Set();
  const partner = PLAYERS.find((p) => p.id === mission.partner).firstName;
  const hour = el('input', { type: 'text', inputmode: 'numeric', class: 'answer', autocomplete: 'off', 'aria-label': 'Heure de la modification' });
  const cards = mission.testimonies.map((t) => {
    const btn = el('button', { type: 'button', class: 'letter-line suspect', 'aria-pressed': 'false' },
      el('span', {}, el('strong', {}, t.name), ` : « ${t.text} »`));
    btn.addEventListener('click', () => {
      if (selected.has(t.id)) selected.delete(t.id); else selected.add(t.id);
      btn.setAttribute('aria-pressed', String(selected.has(t.id)));
      btn.classList.toggle('flagged', selected.has(t.id));
    });
    return btn;
  });
  const witnesses = mission.witnesses.map((w) => el('p', { class: 'witness' }, el('strong', {}, w.name), ` : « ${w.text} »`));
  const submit = () => {
    if (!guard()) return;
    if (!checkAnswer(hour.value, mission.hourAnswers)) return say(msg, 'Il vous faut la bonne heure de la modification. Un autre détective la cherche.');
    const expected = solidAlibis(mission.testimonies, MODIFICATION_HOUR);
    if (isSymbolSet([...selected], expected)) { say(msg, 'Bien vu : ce lutin ne peut pas être le coupable !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas ça. Reparlez-en tous les deux.');
  };
  root.append(
    el('p', { class: 'intro' }, `Un de vos lutins n’a pas pu toucher au registre. Lequel ? Vous devez vous aider, ${partner} et toi : chacun a des informations dont l’autre a besoin.`),
    el('h3', {}, 'Tes lutins (touche ton choix)'),
    el('div', { class: 'letter' }, cards),
    el('h3', {}, 'Les témoins que tu as entendus'),
    el('div', { class: 'letter' }, witnesses),
    el('label', { class: 'field' }, 'Heure de la modification :', hour),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
}
