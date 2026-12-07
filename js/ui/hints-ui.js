// Bouton « indice » : trois niveaux, débloqués avec le temps, jamais punitifs.
import { el } from './dom.js';
import { img, audio } from '../../data/assets.js';
import { unlockedHintLevel } from '../lib/hints.js';

export function mountHints(container, mission, { player, audioPlayer, now = Date.now }) {
  const started = now();
  let shown = 0;
  const list = el('div', { class: 'hint-list' });
  const btn = el('button', { type: 'button', class: 'btn icon-btn hint-btn', disabled: true, 'aria-label': 'Un indice' },
    el('img', { src: img('ui-hint'), alt: '' }),
    player.id === 'charly' ? null : el('span', { class: 'btn-label' }, 'Un indice'));
  const tick = () => { btn.disabled = unlockedHintLevel(started, now()) <= shown || shown >= mission.hints.length; };
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    const hint = mission.hints[shown];
    if (hint.voice) { try { audioPlayer.play(audio(hint.voice)); } catch { /* son pas encore prêt */ } }
    else list.append(el('p', { class: 'hint' }, `Indice ${shown + 1} : ${hint.text}`));
    shown += 1; tick();
  });
  const timer = setInterval(tick, 1000);
  container.append(btn, list);
  return () => clearInterval(timer);
}
