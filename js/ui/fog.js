// Buée sur un miroir : on l'essuie du doigt pour faire apparaître une image. Quand assez de buée est partie, onClear().
import { el } from './dom.js';

export function mountFog(container, { src, portraitSrc, alt = '', threshold = 0.55, onClear }) {
  const image = el('img', { class: 'fog-img', src, alt });
  // Photo verticale si l'écran est en portrait : le navigateur change d'image quand on tourne le téléphone.
  const picture = portraitSrc && portraitSrc !== src
    ? el('picture', {}, el('source', { media: '(orientation: portrait)', srcset: portraitSrc }), image) : image;
  const canvas = el('canvas', { class: 'fog-canvas', 'aria-hidden': 'true' });
  const box = el('div', { class: 'fog' }, picture, canvas);
  const skip = el('button', { type: 'button', class: 'btn fog-skip' }, 'Tout essuyer d’un coup');
  container.append(box, skip);
  let cleared = false; let last = null; let lastCheck = 0;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const paint = () => {
    const w = 360; const h = Math.max(120, Math.round(w * ((image.naturalHeight || 3) / (image.naturalWidth || 4))));
    canvas.width = w; canvas.height = h;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgb(206, 224, 234)'; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) { // petites gouttes plus claires
      ctx.fillStyle = `rgba(255,255,255,${0.12 + (k % 5) * 0.03})`;
      ctx.beginPath(); ctx.arc((k * 97) % w, (k * 53) % h, 12 + (k % 7) * 5, 0, Math.PI * 2); ctx.fill();
    }
  };
  const clear = () => {
    if (cleared) return;
    cleared = true; canvas.classList.add('gone'); skip.hidden = true;
    setTimeout(() => onClear?.(), 500);
  };
  const coverage = () => {
    const { width, height } = canvas; const px = ctx.getImageData(0, 0, width, height).data;
    let gone = 0; let total = 0;
    for (let y = 0; y < height; y += 6) for (let x = 0; x < width; x += 6) { total += 1; if (px[(y * width + x) * 4 + 3] < 40) gone += 1; }
    return gone / total;
  };
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height]; };
  const wipe = (e) => {
    if (cleared || !last) return;
    const [x, y] = at(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = canvas.width * 0.13;
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(x, y); ctx.stroke();
    last = [x, y];
    const now = Date.now();
    if (now - lastCheck > 250) { lastCheck = now; if (coverage() >= threshold) clear(); }
  };
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); last = at(e); wipe(e); });
  canvas.addEventListener('pointermove', wipe);
  const end = () => { last = null; if (!cleared && coverage() >= threshold) clear(); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  skip.addEventListener('click', clear);
  paint();
  // Rechargé à chaque changement d'image (rotation de l'écran) : la buée est refaite aux bonnes proportions.
  image.addEventListener('load', () => { if (!cleared) paint(); });
  return { clear };
}
