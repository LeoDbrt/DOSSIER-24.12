// Scanner de QR codes dans le navigateur : caméra en direct, ou photo si la caméra n'est pas disponible.
import { el } from './dom.js';
import { img } from '../../data/assets.js';
import { decodeQr } from '../lib/qrdecode.js';
import { resolveScan, cameraMessage } from '../lib/scan.js';

const MAX_SIDE = 720;
const readPixels = (source, width, height, canvas) => {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

// openScanner : ouvre la fenêtre de scan. Renvoie une fonction pour la fermer.
export function openScanner({ win = window, onUrl = (url) => { win.location.href = url; } } = {}) {
  const doc = win.document;
  const canvas = doc.createElement('canvas');
  let stream = null; let timer = null; let closed = false;
  const message = el('p', { class: 'scan-msg', role: 'status', 'aria-live': 'polite' }, 'Vise un QR code du jeu.');
  const video = el('video', { class: 'scan-video', playsinline: '', muted: '', autoplay: '', 'aria-label': 'Image de la caméra' });
  video.muted = true;
  const fileInput = el('input', { type: 'file', accept: 'image/*', class: 'scan-file', 'aria-label': 'Prendre une photo du QR code' });
  fileInput.setAttribute('capture', 'environment');
  const close = () => {
    if (closed) return; closed = true;
    clearTimeout(timer);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    doc.removeEventListener('keydown', onKey); overlay.remove(); doc.body.classList.remove('scanning');
    opener?.focus?.();
  };
  const opener = doc.activeElement;
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const handle = (text) => {
    const result = resolveScan(text, win.location.href);
    if (result.ok) { message.textContent = 'QR code reconnu !'; close(); onUrl(result.url); return true; }
    message.textContent = result.message; return false;
  };
  const loop = () => {
    if (closed) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const px = readPixels(video, video.videoWidth, video.videoHeight, canvas);
      const text = decodeQr(px.data, px.width, px.height);
      if (text && handle(text)) return;
    }
    timer = setTimeout(loop, 160);
  };
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0]; fileInput.value = '';
    if (!file) return;
    try {
      const bitmap = await win.createImageBitmap(file);
      const px = readPixels(bitmap, bitmap.width, bitmap.height, canvas);
      const text = decodeQr(px.data, px.width, px.height);
      if (text) handle(text); else message.textContent = 'Je ne vois pas de QR code sur cette photo. Rapproche-toi et recommence.';
    } catch { message.textContent = 'Cette photo ne peut pas être lue. Recommence.'; }
  });
  const closeBtn = el('button', { type: 'button', class: 'btn', onclick: close }, 'Fermer');
  const photoBtn = el('label', { class: 'btn primary scan-photo' }, 'Prendre une photo', fileInput);
  const overlay = el('div', { class: 'scanner', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Scanner un QR code' },
    el('div', { class: 'scan-box' }, video, el('div', { class: 'scan-frame', 'aria-hidden': 'true' })),
    message, el('div', { class: 'row' }, photoBtn, closeBtn));
  doc.body.append(overlay); doc.body.classList.add('scanning');
  doc.addEventListener('keydown', onKey);
  closeBtn.focus();

  const media = win.navigator?.mediaDevices;
  if (!media?.getUserMedia) { message.textContent = cameraMessage('unsupported'); return close; }
  media.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then((s) => {
    if (closed) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s; video.srcObject = s;
    video.play().catch(() => {}); loop();
  }).catch((err) => { if (!closed) message.textContent = cameraMessage(err?.name); });
  return close;
}

export const scanButton = (onClick) => el('button', { type: 'button', class: 'btn icon-btn scan-btn', 'aria-label': 'Scanner un QR code', onclick: onClick },
  el('img', { src: img('ui-camera'), alt: '' }), el('span', { class: 'btn-label' }, 'Scanner'));
