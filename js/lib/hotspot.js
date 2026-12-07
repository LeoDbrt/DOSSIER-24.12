// Zone circulaire en coordonnées normalisées (0 à 1), bord inclus.
export function isInsideHotspot(p, h) {
  return Math.hypot(p.x - h.x, p.y - h.y) <= h.r + 1e-9;
}

// Convertit un clic (en pixels, dans le cadre d'une image affichée en « object-fit: contain ») en coordonnées
// normalisées (0 à 1) du dessin lui-même, marges éventuelles exclues. Peut sortir de 0..1 si le clic est dans la marge.
export function toContentPoint(click, box, aspect) {
  let w = box.width, h = box.height;
  if (w / h > aspect) w = h * aspect; else h = w / aspect;
  const left = box.left + (box.width - w) / 2, top = box.top + (box.height - h) / 2;
  return { x: (click.x - left) / w, y: (click.y - top) / h };
}
