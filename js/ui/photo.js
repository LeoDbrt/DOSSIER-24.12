// Photo de cachette : la version verticale s'affiche quand l'écran est en portrait, l'horizontale en paysage.
// Le navigateur change tout seul d'image quand on tourne le téléphone (balise picture).
import { el } from './dom.js';
import { img, imgPortrait } from '../../data/assets.js';

export function photo(id, props = {}) {
  const landscape = img(id);
  const portrait = imgPortrait(id);
  const image = el('img', { class: 'hideout', src: landscape, alt: '', ...props });
  if (portrait === landscape) return image;
  return el('picture', { class: 'photo' }, el('source', { media: '(orientation: portrait)', srcset: portrait }), image);
}
