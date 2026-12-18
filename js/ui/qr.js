// Affiche un QR code (SVG) via la bibliothèque copiée dans vendor/.
import qrcode from '../../vendor/qrcode.mjs';

export function renderQr(el, text, sizePx) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const cell = Math.max(2, Math.floor(sizePx / (qr.getModuleCount() + 8)));
  // Modules vert nuit sur fond blanc : le fond reste toujours blanc (zone de silence de 4 modules) pour une lecture fiable.
  el.innerHTML = qr.createSvgTag({ cellSize: cell, margin: cell * 4, scalable: true }).replace('fill="black"', 'fill="#14352B"');
  const svg = el.querySelector('svg');
  if (svg) { svg.setAttribute('width', sizePx); svg.setAttribute('height', sizePx); svg.setAttribute('role', 'img'); }
}
