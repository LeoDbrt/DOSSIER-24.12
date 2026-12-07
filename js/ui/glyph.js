// Dessine un pictogramme du code des lutins en SVG (aucun fichier image à charger).
const SHAPES = {
  circle: (c) => `<circle cx="20" cy="20" r="14" fill="${c}"/>`,
  ring: (c) => `<circle cx="20" cy="20" r="12" fill="none" stroke="${c}" stroke-width="6"/>`,
  square: (c) => `<rect x="7" y="7" width="26" height="26" rx="2" fill="${c}"/>`,
  triangle: (c) => `<polygon points="20,5 36,34 4,34" fill="${c}"/>`,
  diamond: (c) => `<polygon points="20,3 37,20 20,37 3,20" fill="${c}"/>`,
  pentagon: (c) => `<polygon points="20,4 36,16 30,35 10,35 4,16" fill="${c}"/>`,
  hexagon: (c) => `<polygon points="11,5 29,5 38,20 29,35 11,35 2,20" fill="${c}"/>`,
  cross: (c) => `<polygon points="14,4 26,4 26,14 36,14 36,26 26,26 26,36 14,36 14,26 4,26 4,14 14,14" fill="${c}"/>`,
  pie: (c) => `<path d="M20 20 L20 5 A15 15 0 1 1 5 20 Z" fill="${c}"/>`,
};

export function glyphSvg(def, size = 44) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${size}" height="${size}" role="img" aria-label="${def.label}">${SHAPES[def.shape](def.color)}</svg>`;
}

export function glyphEl(def, size = 44) {
  const holder = document.createElement('span');
  holder.className = 'glyph';
  holder.innerHTML = glyphSvg(def, size);
  return holder;
}
