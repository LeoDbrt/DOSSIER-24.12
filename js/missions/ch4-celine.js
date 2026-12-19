// Céline : puzzle de déduction. Chaque renne reçoit un soin différent ; on barre (✗) ce qui est impossible et on valide (✓) ce qui est sûr.
import { el } from '../ui/dom.js';
import { GRID } from '../../data/ch4.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

const NEXT = { '': 'no', no: 'yes', yes: '' };
const SYMBOL = { '': '', no: '✗', yes: '✓' };
const NAME = { '': 'vide', no: 'impossible', yes: 'choisi' };

export function mount(root, { mission, state, done }) {
  const guard = createTapGuard(400);
  const msg = feedback();
  const marks = Object.fromEntries(GRID.rows.map((r) => [r, Object.fromEntries(GRID.cols.map((c) => [c, '']))]));
  const saved = state.draft(mission.id, 'grid', {});
  for (const r of GRID.rows) for (const c of GRID.cols) if (['no', 'yes'].includes(saved?.[r]?.[c])) marks[r][c] = saved[r][c];
  const cell = (r, c) => {
    const b = el('button', { type: 'button', class: 'cell' });
    const draw = () => { b.textContent = SYMBOL[marks[r][c]]; b.dataset.state = marks[r][c]; b.setAttribute('aria-label', `${r}, ${GRID.colLabels[c]} : ${NAME[marks[r][c]]}`); };
    b.addEventListener('click', () => { marks[r][c] = NEXT[marks[r][c]]; state.saveDraft(mission.id, 'grid', marks); draw(); });
    draw();
    return b;
  };
  const table = el('table', { class: 'logic-grid' },
    el('thead', {}, el('tr', {}, el('th', {}), GRID.cols.map((c) => el('th', { scope: 'col' }, GRID.colLabels[c])))),
    el('tbody', {}, GRID.rows.map((r) => el('tr', {}, el('th', { scope: 'row' }, r), GRID.cols.map((c) => el('td', {}, cell(r, c)))))));
  const submit = () => {
    if (!guard()) return;
    const picked = GRID.rows.map((r) => GRID.cols.filter((c) => marks[r][c] === 'yes'));
    if (picked.some((p) => p.length !== 1)) return say(msg, 'Mets un ✓ pour chaque renne : un seul soin par renne.');
    if (GRID.rows.every((r, i) => picked[i][0] === GRID.solution[r])) { say(msg, 'Tous les rennes sont bichonnés !', true); setTimeout(() => done(), 700); }
    else say(msg, 'Pas encore. Relis les indices un par un et barre d’abord ce qui est impossible.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Avant la grande tournée, les quatre rennes passent au salon de beauté du Pôle Nord. Chacun reçoit un soin différent. Retrouve le soin de chaque renne.'),
    el('ul', { class: 'clues' }, GRID.clues.map((c) => el('li', {}, c.text))),
    el('p', { class: 'muted' }, 'Touche une case une fois pour ✗ (impossible), deux fois pour ✓ (c’est son soin).'),
    table,
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel : comment résoudre ce genre de grille'),
      el('p', {}, 'Exemple : Alice, Bob et Chloé boivent chacun une boisson différente : thé, café ou chocolat. Alice ne boit ni thé ni café. Bob ne boit pas de thé.'),
      el('p', {}, 'Alice ne peut boire que du chocolat : ✓. Le chocolat est pris, donc Bob ne peut boire que du café, et il reste le thé pour Chloé.'),
      el('p', {}, 'Dès qu’un ✓ est posé, barre le reste de sa ligne et de sa colonne.')),
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
}
