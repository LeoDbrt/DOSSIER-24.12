// Lit un QR code dans des pixels RGBA (jsQR, copié dans vendor/). Renvoie le texte ou null.
import jsQR from '../../vendor/jsqr.mjs';

export function decodeQr(rgba, width, height) {
  try {
    const result = jsQR(rgba, width, height, { inversionAttempts: 'attemptBoth' });
    return result ? result.data : null;
  } catch { return null; }
}
