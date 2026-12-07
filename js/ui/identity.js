// Écrans d'identité : confirmation du prénom, choix du nom et de l'avatar, révélation du rôle.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { createTapGuard } from '../lib/tapguard.js';

export const AVATARS = ['lutin', 'renne', 'pingouin', 'bonhomme', 'ours', 'assistant'];
const NAME_IDEAS = ['Agent Flocon', 'Inspecteur Grelot', 'Capitaine Étoile', 'Agent Sapin', 'Détective Chocolat'];

export function iconButton(iconId, label, onClick, cls = '') {
  return el('button', { type: 'button', class: `btn icon-btn ${cls}`, 'aria-label': label, onclick: onClick },
    el('img', { src: img(iconId), alt: '' }), el('span', { class: 'btn-label' }, label));
}

export function confirmScreen(app, player, { onYes, onNo }) {
  clear(app).append(el('section', { class: 'screen center' },
    el('h1', {}, `C’est bien toi, ${player.firstName}\u00a0?`),
    el('div', { class: 'row' }, iconButton('ui-yes', 'Oui', onYes), iconButton('ui-no', 'Non', onNo))));
}

export function switchScreen(app, current, player, { onYes, onNo }) {
  clear(app).append(el('section', { class: 'screen center' },
    el('h1', {}, `Cet appareil est celui de ${current.firstName}.`),
    el('p', {}, `Veux-tu qu’il devienne celui de ${player.firstName} ?`),
    el('div', { class: 'row' }, iconButton('ui-yes', 'Oui', onYes), iconButton('ui-no', 'Non', onNo))));
}

export function pickScreen(app, players, { onPick }) {
  clear(app).append(el('section', { class: 'screen center' },
    el('h1', {}, 'Qui es-tu ?'),
    el('div', { class: 'row' }, players.map((p) => el('button', { type: 'button', class: 'btn', onclick: () => onPick(p) }, p.firstName)))));
}

export function profileScreen(app, player, { onDone }) {
  const needsName = player.id !== 'charly';
  let avatar = null;
  let name = needsName ? '' : player.firstName;
  const guard = createTapGuard(400);
  const ok = iconButton('ui-yes', 'Valider', () => {
    if (!guard() || !avatar || (needsName && !name.trim())) return;
    onDone({ playerId: player.id, detectiveName: name.trim() || player.firstName, avatarId: avatar });
  }, 'primary');
  ok.disabled = true;
  const refresh = () => { ok.disabled = !avatar || (needsName && !name.trim()); };
  const input = el('input', { type: 'text', maxlength: '24', placeholder: 'Ton nom de détective', 'aria-label': 'Nom de détective',
    oninput: (e) => { name = e.target.value; refresh(); } });
  const avatarButtons = AVATARS.map((a) => {
    const b = el('button', { type: 'button', class: 'btn', 'aria-label': a, onclick: () => {
      avatar = a; avatarButtons.forEach((x) => x.classList.toggle('selected', x === b)); refresh();
    } }, el('img', { src: img(`avatar-${a}`), alt: '' }));
    return b;
  });
  clear(app).append(el('section', { class: 'screen center' },
    el('h1', {}, needsName ? 'Crée ton détective' : 'Choisis ton personnage'),
    needsName ? [input, el('div', { class: 'chips' }, NAME_IDEAS.map((n) => el('button', { type: 'button', class: 'chip',
      onclick: () => { input.value = n; name = n; refresh(); } }, n)))] : null,
    el('div', { class: 'avatars' }, avatarButtons), ok));
}

export function roleScreen(app, player, identity, { onDone }) {
  clear(app).append(el('section', { class: 'screen center' },
    el('img', { src: img(`avatar-${identity.avatarId}`), alt: '', width: 160, height: 160 }),
    el('h1', {}, identity.detectiveName),
    el('h2', {}, player.roleName),
    el('p', {}, player.pitch),
    iconButton('ui-continue', 'Commencer', onDone, 'primary')));
}
