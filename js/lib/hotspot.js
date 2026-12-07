// Zone circulaire en coordonnées normalisées (0 à 1), bord inclus.
export function isInsideHotspot(p, h) {
  return Math.hypot(p.x - h.x, p.y - h.y) <= h.r + 1e-9;
}
