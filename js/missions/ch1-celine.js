// Céline : une lettre du Père Noël contient 3 phrases qui contredisent sa fiche d'identité. Les retrouver.
import { el } from '../ui/dom.js';
import { isSymbolSet } from '../lib/symbols.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, state, done }) {
  const guard = createTapGuard(400);
  const known = new Set(mission.letter.map((l) => l.id));
  const selected = new Set(state.draft(mission.id, 'selected', []).filter((id) => known.has(id)));
  const keep = () => state.saveDraft(mission.id, 'selected', [...selected]);
  const msg = feedback();
  const lines = mission.letter.map((line, i) => {
    const btn = el('button', { type: 'button', class: 'letter-line', 'aria-pressed': String(selected.has(line.id)) },
      el('span', { class: 'line-no' }, String(i + 1)), el('span', {}, line.text));
    btn.addEventListener('click', () => {
      if (selected.has(line.id)) selected.delete(line.id); else selected.add(line.id);
      btn.setAttribute('aria-pressed', String(selected.has(line.id))); keep();
      btn.classList.toggle('flagged', selected.has(line.id));
    });
    btn.classList.toggle('flagged', selected.has(line.id));
    return btn;
  });
  const expected = mission.letter.filter((l) => l.wrong).map((l) => l.id);
  const submit = () => {
    if (!guard()) return;
    if (selected.size !== expected.length) return say(msg, `Il y a exactement ${expected.length} erreurs. Sélectionne ${expected.length} phrases.`);
    if (isSymbolSet([...selected], expected)) { say(msg, 'Tu as démasqué les trois erreurs !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Ce n’est pas ça. Relis la fiche et compare-la phrase par phrase.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Cette lettre est signée du Père Noël, mais elle contient 3 erreurs : 3 phrases contredisent sa fiche d’identité. Touche-les, puis valide.'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Fiche d’identité du Père Noël'),
      el('ul', { class: 'sheet' }, mission.sheet.map((t) => el('li', {}, t)))),
    el('div', { class: 'letter' }, lines),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider mes 3 erreurs'),
    msg);
}
