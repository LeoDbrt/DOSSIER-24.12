// Lou : une empreinte de botte a été trouvée devant la salle des serveurs. Les 5 cartes « dessous de botte » de l'enveloppe
// montrent les semelles des lutins suspects : retrouver ceux qui portent exactement ces bottes.
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { SUSPECTS } from '../../data/suspects.js';
import { soleSvg } from '../lib/soles.js';
import { isSymbolSet } from '../lib/symbols.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, state, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const selected = new Set(state.draft(mission.id, 'selected', []).filter((id) => mission.suspects.includes(id)));
  const sole = el('div', { class: 'sole-big' });
  sole.innerHTML = soleSvg(mission.target);
  const picks = mission.suspects.map((id) => {
    const suspect = SUSPECTS.find((s) => s.id === id);
    const btn = el('button', { type: 'button', class: 'pick', 'aria-pressed': String(selected.has(id)), 'data-suspect': id },
      el('img', { src: img(`silhouette-${id}`), alt: '' }), el('span', {}, suspect.label));
    btn.addEventListener('click', () => {
      if (selected.has(id)) selected.delete(id); else selected.add(id);
      btn.setAttribute('aria-pressed', String(selected.has(id)));
      state.saveDraft(mission.id, 'selected', [...selected]);
      btn.classList.toggle('flagged', selected.has(id));
    });
    btn.classList.toggle('flagged', selected.has(id));
    return btn;
  });
  const submit = () => {
    if (!guard()) return;
    if (selected.size !== mission.correct.length) return say(msg, `Deux lutins portent ces bottes. Choisis-en ${mission.correct.length}.`);
    if (isSymbolSet([...selected], mission.correct)) { say(msg, 'Tu as trouvé les deux lutins !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Un des lutins choisis n’a pas exactement la même semelle. Compare encore chaque détail.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Une empreinte de botte a été trouvée dans la neige devant la salle des serveurs. Ouvre l’enveloppe : elle contient 5 cartes qui montrent le dessous des bottes de 5 lutins.'),
    el('figure', { class: 'sole-fig' }, sole, el('figcaption', {}, 'L’empreinte dans la neige')),
    el('p', { class: 'intro' }, 'Quelles cartes ont exactement la même semelle que l’empreinte ? Retourne-les pour voir quel lutin les porte, puis touche-les ici.'),
    el('div', { class: 'picks' }, picks),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider mes 2 lutins'),
    msg);
}
