// Céline : trois faits relevés dans les registres, cinq déclarations de lutins. Une seule est démentie par les faits.
import { el } from '../ui/dom.js';
import { SUSPECTS } from '../../data/suspects.js';
import { LIAR } from '../../data/ch5.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, state, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  let chosen = LIAR.statements.find((s) => s.who === state.draft(mission.id, 'who')) ?? null;
  const buttons = LIAR.statements.map((s) => {
    const btn = el('button', { type: 'button', class: 'pick statement', 'aria-pressed': String(chosen === s), 'data-who': s.who },
      el('strong', {}, SUSPECTS.find((x) => x.id === s.who).label), el('span', {}, `« ${s.text} »`));
    btn.addEventListener('click', () => {
      chosen = s; state.saveDraft(mission.id, 'who', s.who);
      buttons.forEach((b) => { const on = b === btn; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('flagged', on); });
    });
    btn.classList.toggle('flagged', chosen === s);
    return btn;
  });
  const submit = () => {
    if (!guard()) return;
    if (!chosen) return say(msg, 'Touche d’abord la déclaration qui te paraît fausse.');
    if (chosen.lie) { say(msg, 'Tu as démasqué le menteur !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Cette déclaration n’est contredite par aucun fait. Relis les faits : laquelle ne peut pas être vraie ?');
  };
  root.append(
    el('p', { class: 'intro' }, 'Sur la carte, tu rends visite aux archives des témoignages. Voici trois faits relevés par le registre, puis la déclaration de chacun des cinq lutins. Quatre disent la vérité. Une seule déclaration est impossible si les faits sont vrais.'),
    el('div', { class: 'facts' }, el('h3', {}, 'Les faits'), el('ul', {}, LIAR.facts.map((f) => el('li', {}, f)))),
    el('h3', {}, 'Les déclarations'),
    el('div', { class: 'picks statements' }, buttons),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'C’est cette déclaration qui est fausse'),
    msg);
}
