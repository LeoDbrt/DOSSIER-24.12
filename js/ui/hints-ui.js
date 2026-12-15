// Bouton « indice » : trois niveaux, débloqués avec le temps, jamais punitifs.
import { el } from './dom.js';
import { img } from '../../data/assets.js';
import { unlockedHintLevel } from '../lib/hints.js';

export function mountHints(container, mission, { player, audioPlayer, onTuto, now = Date.now }) {
  const started = now();
  let shown = 0;
  const list = el('div', { class: 'hint-list' });
  const btn = el('button', { type: 'button', class: 'btn icon-btn hint-btn', disabled: true, 'aria-label': 'Un indice' },
    el('img', { src: img('ui-hint'), alt: '' }),
    player.id === 'charly' ? null : el('span', { class: 'btn-label' }, 'Un indice'));
  // Charly : l'ampoule relance le tuto animé, à volonté (pas de délai, pas de texte).
  const tuto = Boolean(mission.hints[0]?.tuto);
  const tick = () => { if (tuto) { btn.disabled = false; return; }
    btn.disabled = unlockedHintLevel(started, now()) <= shown || shown >= mission.hints.length; };
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    if (tuto) { onTuto?.(); return; }
    const hint = mission.hints[shown];
    list.append(el('p', { class: 'hint' }, `Indice ${shown + 1} : ${hint.text}`));
    shown += 1; tick();
  });
  const timer = setInterval(tick, 1000);
  tick();
  container.append(btn, list);
  return () => clearInterval(timer);
}
