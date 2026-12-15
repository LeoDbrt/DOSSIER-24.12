// Tuto animé de Charly : une main d'enfant montre un exemple qui réussit, puis un exemple qui rate, puis « À toi ! ».
// Sans son ni texte. S'affiche par-dessus la mission (qui reste intacte dessous) ; l'ampoule le relance à tout moment.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { TUTORIALS } from '../../data/tutorials.js';
import { buildTimeline, itemImage } from '../lib/tutorial.js';
import { stepAngles } from '../lib/steps.js';
import { createTapGuard } from '../lib/tapguard.js';

// Le bout du doigt dans le dessin de la main (fractions de sa largeur et de sa hauteur).
export const HAND_TIP = { x: 0.16, y: 0.16 };
const PAUSE_BETWEEN = 600;
const PAUSE_LOOP = 1400;

const reduced = (win) => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export function mountTutorial(parent, missionId, { onStart, win = window } = {}) {
  const tutorial = TUTORIALS[missionId];
  if (!tutorial) return null;
  const speed = reduced(win) ? 0.4 : 1;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  const stage = el('div', { class: `tuto-stage tuto-${tutorial.layout}`, 'aria-hidden': 'true' });
  const hand = el('img', { class: 'tuto-hand', src: img('ui-hand'), alt: '' });
  const badge = el('img', { class: 'tuto-badge', src: img('ui-yes'), alt: '' });
  const guard = createTapGuard(500);
  const go = el('button', { type: 'button', class: 'btn icon-btn tuto-go', 'aria-label': 'À toi !' }, el('img', { src: img('ui-continue'), alt: '' }));
  const overlay = el('div', { class: 'tuto no-select', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Comment jouer' }, stage, go);
  overlay.addEventListener('dragstart', (e) => e.preventDefault());
  let items = [];
  let shadow = null;
  let reveal = null;
  let lit = 0;

  // Traces de pas : seule la prochaine empreinte brille (en doré), comme dans le jeu.
  function markNext() { items.forEach((it, i) => it.classList.toggle('next', i === lit)); }

  function layout(scene) {
    clear(stage);
    lit = 0;
    if (tutorial.layout === 'steps') {
      const angles = stepAngles(scene.points);
      items = scene.items.map((id, i) => el('div', { class: 'tuto-item tuto-print', style: `left:${scene.points[i][0]}%;top:${scene.points[i][1]}%;--rot:${angles[i]}deg` },
        el('img', { src: img(itemImage(tutorial.layout, id)), alt: '' })));
      reveal = el('img', { class: 'tuto-reveal', src: img(`symbol-${scene.reveal}`), alt: '' });
      stage.append(...items, reveal, hand, badge);
      markNext();
    } else {
      shadow = scene.shadow ? el('div', { class: 'tuto-shadow-box' }, el('img', { src: img(`symbol-${scene.shadow}`), alt: '' })) : null;
      const row = el('div', { class: 'tuto-items' });
      items = scene.items.map((id, i) => el('div', { class: 'tuto-item', style: tutorial.layout === 'ghosts' ? `animation-delay:${i * 0.9}s` : '' },
        el('img', { src: img(itemImage(tutorial.layout, id)), alt: '' })));
      row.append(...items);
      stage.append(...(shadow ? [shadow] : []), row, hand, badge);
    }
    badge.className = 'tuto-badge';
    hand.className = 'tuto-hand';
    place(scene.taps[0] ?? -1, true);
  }

  // Pose la main pour que le bout de son doigt soit au centre de l'image visée (ou dans le vide si index = -1).
  function place(index, instant = false) {
    const w = hand.offsetWidth || 96, h = hand.offsetHeight || 120;
    let cx, cy;
    if (index >= 0 && items[index]) {
      const it = items[index];
      cx = it.offsetLeft + it.offsetWidth / 2;
      cy = it.offsetTop + it.offsetHeight / 2;
    } else { cx = stage.clientWidth * 0.5; cy = stage.clientHeight * 0.9; }
    if (instant) hand.style.transition = 'none';
    hand.style.transform = `translate(${Math.round(cx - w * HAND_TIP.x)}px, ${Math.round(cy - h * HAND_TIP.y)}px)`;
    if (instant) { void hand.offsetWidth; hand.style.transition = ''; }
  }

  function playScene(scene, then) {
    layout(scene);
    const { steps, duration } = buildTimeline(scene, { speed });
    for (const s of steps) {
      later(() => {
        if (s.type === 'move') place(s.to);
        else if (s.type === 'tap') {
          hand.classList.add('press'); later(() => hand.classList.remove('press'), 260 * speed + 40);
          if (tutorial.layout === 'steps') {
            const it = items[s.index];
            if (s.index === lit) { it.classList.add('picked'); lit += 1; markNext(); }
            else { it.classList.add('shake'); later(() => it.classList.remove('shake'), 450); }
          } else items[s.index]?.classList.add('picked');
        } else {
          badge.src = img(s.outcome === 'ok' ? 'ui-yes' : 'ui-no');
          badge.classList.add('show', s.outcome);
          if (tutorial.layout === 'steps') { if (s.outcome === 'ok') reveal.classList.add('show'); return; }
          const hit = s.hit.filter((i) => i >= 0).map((i) => items[i]);
          if (s.outcome === 'ok') { hit.forEach((n) => n.classList.add('hop')); shadow?.classList.add('found'); }
          else if (hit.length) hit.forEach((n) => n.classList.add('shake'));
          else stage.classList.add('shake');
          later(() => stage.classList.remove('shake'), 500);
        }
      }, s.at);
    }
    later(then, duration + PAUSE_BETWEEN * speed);
  }

  function loop() {
    const [first, second] = tutorial.scenes;
    playScene(first, () => playScene(second, () => later(loop, PAUSE_LOOP * speed)));
  }

  go.addEventListener('click', () => { if (!guard()) return; close(); onStart?.(); });
  function close() { timers.forEach(clearTimeout); timers.clear(); overlay.remove(); }

  parent.append(overlay);
  loop();
  go.focus({ preventScroll: true });
  return { close, element: overlay };
}
