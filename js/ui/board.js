// Tableau d'enquête : calcule ce qui est visible (boardView, testable) et l'affiche (render).
import { BOARD_SECTIONS } from '../../data/board.js';
import { EVIDENCES } from '../../data/suspects.js';
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';

export function boardView(discovered) {
  const found = new Set(discovered);
  return BOARD_SECTIONS.map((section) => ({
    id: section.id, title: section.title,
    slots: section.items.map((item) => {
      const open = section.opensWith ? found.has(section.opensWith) : found.has(item.id);
      const cleared = section.id === 'suspects'
        && EVIDENCES.some((e) => found.has(e.id) && e.clears.includes(item.id));
      return { id: item.id, found: open, label: open ? item.label : null,
        image: open ? item.image ?? null : null, cleared: open && cleared };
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
    render(container) {
      clear(container);
      for (const section of boardView(store.get(key, []))) {
        container.append(el('section', { class: 'board-section' }, el('h3', {}, section.title),
          el('div', { class: 'board-slots' }, section.slots.map((slot) =>
            el('div', { class: `slot${slot.found ? ' found' : ''}${slot.cleared ? ' cleared' : ''}`, 'data-slot': slot.id },
              slot.image ? el('img', { src: img(slot.image), alt: '' }) : null,
              el('span', {}, slot.found ? slot.label : '?'),
              slot.cleared ? el('small', {}, 'Écarté') : null)))));
      }
    },
  };
}
