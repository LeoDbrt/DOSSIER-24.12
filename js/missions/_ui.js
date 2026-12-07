// Petits morceaux d'interface partagés par les missions.
import { el } from '../ui/dom.js';

export function feedback() {
  return el('p', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
}
export function say(node, text, ok = false) {
  node.textContent = text;
  node.className = `feedback ${ok ? 'ok' : 'ko'}`;
}
