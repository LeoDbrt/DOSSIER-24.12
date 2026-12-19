// Que faire d'un QR code lu par la caméra ? Seuls les liens du jeu (même site, même dossier) sont suivis.
import { parseLink } from './links.js';

const REFUSED = 'Ce QR code n’est pas celui du jeu. Scanne un QR code de l’écran commun.';
const directory = (pathname) => pathname.slice(0, pathname.lastIndexOf('/') + 1);

export function resolveScan(text, currentHref) {
  const refuse = () => ({ ok: false, message: REFUSED });
  if (typeof text !== 'string') return refuse();
  let target; let here;
  try { target = new URL(text.trim()); here = new URL(currentHref); } catch { return refuse(); }
  const sameSite = ['http:', 'https:'].includes(target.protocol) && target.origin === here.origin
    && directory(target.pathname) === directory(here.pathname) && target.pathname.endsWith('/detective.html');
  if (!sameSite) return refuse();
  const link = parseLink(target.href);
  if (!link.playerId && !link.chapter && !link.final && !link.substitute) return refuse();
  return { ok: true, url: target.href };
}

// Message à afficher quand la caméra ne démarre pas (errName = nom de l'erreur du navigateur, ou 'unsupported').
export function cameraMessage(errName) {
  switch (errName) {
    case 'NotAllowedError': case 'SecurityError':
      return 'La caméra est bloquée. Autorise-la dans les réglages du navigateur, ou prends une photo du QR code.';
    case 'NotFoundError': case 'OverconstrainedError':
      return 'Aucune caméra trouvée sur cet appareil. Prends plutôt une photo du QR code.';
    case 'NotReadableError':
      return 'La caméra est déjà utilisée par une autre application. Ferme-la, ou prends une photo du QR code.';
    case 'unsupported':
      return 'La caméra n’est pas disponible ici (elle demande la version en ligne du jeu). Prends plutôt une photo du QR code.';
    default:
      return 'La caméra ne démarre pas. Prends plutôt une photo du QR code.';
  }
}
