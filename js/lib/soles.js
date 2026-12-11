// Dessin des semelles de bottes (empreinte du chapitre 3 et cartes de l'enveloppe), toujours généré par le même code
// pour que l'écran et le papier montrent exactement les mêmes détails.
export const SOLE_FEATURES = ['toe', 'studs', 'notch', 'band'];
const TOES = { round: 'M24 70 C24 30 44 12 60 12 C76 12 96 30 96 70',
               pointed: 'M24 70 C30 40 50 22 60 6 C70 22 90 40 96 70',
               square: 'M24 70 L24 22 L96 22 L96 70' };
const LOWER = 'L96 150 C96 190 84 232 60 232 C36 232 24 190 24 150 Z';
const PAPER = '#f4efe6'; const RUBBER = '#3b2f2f';

function check(sole) {
  if (!(sole.toe in TOES)) throw new Error(`pointe inconnue : ${sole.toe}`);
  if (![2, 3, 4].includes(sole.studs)) throw new Error(`nombre de points inconnu : ${sole.studs}`);
  if (!['left', 'right', 'none'].includes(sole.notch)) throw new Error(`entaille inconnue : ${sole.notch}`);
}

export function soleSvg(sole) {
  check(sole);
  const step = 48 / (sole.studs - 1);
  const dots = Array.from({ length: sole.studs }, (_, i) => `<circle cx="${36 + i * step}" cy="74" r="6" fill="${PAPER}"/>`).join('');
  const notch = sole.notch === 'left' ? `<path d="M22 182 L42 192 L22 204 Z" fill="${PAPER}"/>`
    : sole.notch === 'right' ? `<path d="M98 182 L78 192 L98 204 Z" fill="${PAPER}"/>` : '';
  const band = sole.band ? `<rect x="24" y="118" width="72" height="14" fill="${PAPER}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 240" role="img" aria-label="Dessous de botte">`
    + `<rect width="120" height="240" rx="10" fill="${PAPER}"/>`
    + `<path d="${TOES[sole.toe]} ${LOWER}" fill="${RUBBER}"/>`
    + `${dots}${band}<circle cx="60" cy="196" r="14" fill="none" stroke="${PAPER}" stroke-width="4"/>${notch}</svg>`;
}

export const differences = (a, b) => SOLE_FEATURES.filter((f) => a[f] !== b[f]);
export const sameSole = (a, b) => differences(a, b).length === 0;
export const matchingSuspects = (target, soles) => Object.keys(soles).filter((id) => sameSole(target, soles[id]));
