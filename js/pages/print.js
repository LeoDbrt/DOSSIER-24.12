// Kit d'impression du meneur de jeu : cartes « dessous de botte », bandes du planning, QR code de la porte du sous-sol.
import { el } from '../ui/dom.js';
import { renderQr } from '../ui/qr.js';
import { buildFinalLink } from '../lib/links.js';
import { soleSvg } from '../lib/soles.js';
import { img } from '../../data/assets.js';
import { SUSPECTS } from '../../data/suspects.js';
import { SOLES, STRIPS, ROOMS, ENVELOPE_ROOM, BOOT_ROOM } from '../../data/ch3.js';
import { FINAL_CODES } from '../../data/config.js';

const TAG_NAMES = { terry: 'Terry', celine: 'Céline', johan: 'Johan' };

export function bootPrint(win = window) {
  const app = win.document.getElementById('app');
  const base = new URL('./', win.location.href).href;

  const soleCard = (id) => {
    const front = el('div', { class: 'sole-face' });
    front.innerHTML = soleSvg(SOLES[id]);
    return el('div', { class: 'sole-card', 'data-suspect': id },
      front,
      el('div', { class: 'sole-back' }, el('img', { src: img(`silhouette-${id}`), alt: '' }),
        el('span', {}, SUSPECTS.find((s) => s.id === id).label)));
  };
  const strip = (s) => el('div', { class: 'strip', 'data-strip': s.id },
    el('img', { src: img(`symbol-${s.mark}`), alt: '' }),
    el('ul', {}, s.lines.map((line) => el('li', {}, line))),
    el('span', { class: 'where no-print' }, s.inBoot ? 'À glisser dans la botte' : 'À mettre dans l’enveloppe'));
  const giftTag = ([who, code]) => el('div', { class: 'gift-tag', 'data-gift': who },
    el('span', { class: 'tag-for' }, `Cadeau de ${TAG_NAMES[who]}`),
    el('span', { class: 'tag-label' }, 'Code pour l’écran commun'),
    el('strong', { class: 'tag-code' }, code));
  const qr = el('div', { class: 'qr' });
  queueMicrotask(() => renderQr(qr, buildFinalLink(base), 720));

  app.replaceChildren(
    el('header', { class: 'no-print' },
      el('h1', {}, 'Kit d’impression'),
      el('p', {}, `Imprime cette page, découpe suivant les pointillés, puis cache l’enveloppe dans ${ROOMS[ENVELOPE_ROOM].label}. Cache la botte (avec la bande de Johan) dans ${ROOMS[BOOT_ROOM].label}, à hauteur d’enfant.`),
      el('button', { type: 'button', class: 'action', onclick: () => win.print() }, 'Imprimer')),
    el('section', {},
      el('h2', {}, 'Enveloppe : 5 cartes « dessous de botte »'),
      el('p', { class: 'no-print' }, 'Plie chaque carte en deux (semelle devant, lutin derrière) ou imprime en recto-verso.'),
      el('div', { class: 'cards' }, Object.keys(SOLES).map(soleCard))),
    el('section', {},
      el('h2', {}, 'Planning déchiré : 6 bandes'),
      el('p', { class: 'no-print' }, '5 bandes vont dans l’enveloppe. La bande marquée du cadeau (Johan) va dans la botte.'),
      el('div', { class: 'strips' }, STRIPS.map(strip))),
    el('section', { class: 'tags' },
      el('h2', {}, 'Étiquettes des cadeaux (chapitre 6)'),
      el('p', { class: 'no-print' }, 'Découpe chaque étiquette et colle-la sur le cadeau (dessous ou à l’intérieur du papier). Le code n’est affiché sur aucun téléphone : les joueurs doivent retrouver le cadeau pour le lire.'),
      el('div', { class: 'gift-tags' }, Object.entries(FINAL_CODES).map(giftTag))),
    el('section', { class: 'cellar' },
      el('h2', {}, 'Porte du sous-sol'),
      el('p', { class: 'no-print' }, 'À coller sur la porte, côté joueurs. Une page entière : le QR code se scanne de loin.'),
      el('figure', {}, qr, el('figcaption', {}, 'L’atelier secret de Pompon'), el('p', { class: 'cellar-hint' }, 'Scanne ce code avec le téléphone de ton équipe.'))));
}
