// Remettre des cartes dans l'ordre : on touche une carte pour la poser dans la chronologie, on touche une carte posée pour la retirer.
import { el, clear } from './dom.js';

export function mountOrderBoard(container, { items, emptyText = 'Touche un événement pour le poser ici.', lineLabel = 'Ma chronologie, du plus tôt au plus tard', initial = [], onChange = () => {} }) {
  // Un ordre sauvegardé n'est repris que s'il ne contient que des cartes connues, sans doublon.
  let placed = initial.filter((id, i) => items.some((x) => x.id === id) && initial.indexOf(id) === i);
  const pool = el('div', { class: 'order-pool' });
  const line = el('ol', { class: 'order-line', 'aria-label': lineLabel });
  const label = (id) => items.find((i) => i.id === id).label;
  const draw = () => {
    clear(pool); clear(line);
    for (const item of items.filter((i) => !placed.includes(i.id))) {
      pool.append(el('button', { type: 'button', class: 'order-card', onclick: () => { placed = [...placed, item.id]; onChange([...placed]); draw(); } }, item.label));
    }
    if (placed.length === 0) line.append(el('li', { class: 'order-empty' }, emptyText));
    placed.forEach((id, i) => line.append(el('li', {},
      el('button', { type: 'button', class: 'order-card placed', 'aria-label': `${i + 1}. ${label(id)} (toucher pour retirer)`,
        onclick: () => { placed = placed.filter((p) => p !== id); onChange([...placed]); draw(); } },
      el('span', { class: 'order-no' }, String(i + 1)), label(id)))));
  };
  draw();
  container.append(pool, line);
  return { order: () => [...placed], count: items.length };
}
