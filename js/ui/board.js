// Tableau d'enquête : calcule ce qui est visible (boardView, testable) et l'affiche (render).
import { BOARD_SECTIONS } from '../../data/board.js';
import { SUSPECTS, EVIDENCES } from '../../data/suspects.js';
import { el, clear } from './dom.js';

export function boardView(discovered) {
  const found = new Set(discovered);
  return BOARD_SECTIONS.map((section) => ({
    id: section.id, title: section.title,
    slots: section.items.map((item) => {
      const open = section.opensWith ? found.has(section.opensWith) : found.has(item.id);
      const cleared = section.id === 'suspects'
        && EVIDENCES.some((e) => found.has(e.id) && e.clears.includes(item.id));
      const marks = open && section.id === 'suspects'
        ? EVIDENCES.filter((e) => found.has(e.id) && e.marks?.includes(item.id)).map((e) => e.id) : [];
      return { id: item.id, found: open, label: open ? item.label : null,
        image: open ? item.image ?? null : null, cleared: open && cleared, marks };
    }),
  }));
}

export function createBoard(store) {
  const key = 'tv.board';
  return {
    discover(...ids) {
      const list = store.get(key, []);
      const next = [...new Set([...list, ...ids])];
      if (next.length !== list.length) store.set(key, next);
    },
    discovered: () => store.get(key, []),
    reset() { store.remove(key); },
    // À l'écran, seuls les suspects restent affichés ; la preuve qui écarte un lutin est notée sur sa fiche.
    render(container, { hideMarks = false } = {}) {
      const discovered = store.get(key, []);
      const view = boardView(discovered);
      const slots = view.find((s) => s.id === 'suspects').slots;
      const proofNames = BOARD_SECTIONS.find((s) => s.id === 'evidence').items;
      const open = slots.every((s) => s.found);
      const left = slots.filter((s) => s.found && !s.cleared).length;
      clear(container).append(
        el('h2', {}, 'Les suspects', el('small', {}, open ? `${left} encore possible${left > 1 ? 's' : ''}` : 'dossier verrouillé')),
        el('ul', {}, slots.map((slot) => {
          const proof = slot.cleared && EVIDENCES.find((e) => discovered.includes(e.id) && e.clears.includes(slot.id));
          return el('li', { class: `suspect-card${slot.found ? ' found' : ''}${slot.cleared ? ' cleared' : ''}`, 'data-slot': slot.id },
            el('div', {}, el('strong', {}, slot.found ? slot.label : '?'),
              slot.found ? el('span', {}, SUSPECTS.find((s) => s.id === slot.id).place) : null),
            proof ? el('em', {}, 'Écarté', el('small', {}, proofNames.find((p) => p.id === proof.id).label))
              // Au-delà de deux preuves on les compte : la liste ferait déborder la fiche hors de l'écran.
              : discovered.includes('accusation') && slot.found && left === 1 ? el('em', { class: 'mark' }, 'Coupable', el('small', {}, 'Accusé par l’équipe'))
              : !hideMarks && slot.marks.length ? el('em', { class: 'mark' }, 'Piste', el('small', {}, slot.marks.length > 2 ? `${slot.marks.length} preuves` : slot.marks.map((id) => proofNames.find((p) => p.id === id).label).join(', '))) : null);
        })));
    },
  };
}
