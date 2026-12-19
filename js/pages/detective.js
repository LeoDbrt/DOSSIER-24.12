// Page personnelle d'un détective : identité, rôle, missions du chapitre ouvert.
import { parseLink } from '../lib/links.js';
import { createStore } from '../lib/storage.js';
import { createGameState } from '../lib/state.js';
import { decideEntry } from '../lib/entry.js';
import { PLAYERS } from '../../data/players.js';
import { CHAPTERS } from '../../data/chapters.js';
import { img } from '../../data/assets.js';
import { el, clear } from '../ui/dom.js';
import { confirmScreen, switchScreen, pickScreen, profileScreen, roleScreen } from '../ui/identity.js';
import { mountMissions } from '../ui/mission-host.js';
import { consumeReset } from '../lib/reset.js';
import { openScanner, scanButton } from '../ui/scanner.js';
import { createCaveLock } from '../lib/cave-lock.js';
import { CAVE_CODE } from '../../data/config.js';
import { iconButton } from '../ui/identity.js';

const playerOf = (id) => PLAYERS.find((p) => p.id === id);

export function bootDetective(win = window) {
  const app = win.document.getElementById('app');
  const store = createStore();
  consumeReset(win, store);
  const state = createGameState(store);
  let link = parseLink(win.location.href);
  let viewChapter = null;
  let stopMissions = () => {};

  if (link.chapter) state.openChapter(link.chapter);
  if (link.substitute) state.revealSubstitute(link.substitute);
  if (link.final) { showFinal(); return; }
  route();

  function route() {
    stopMissions();
    const identity = state.identity();
    switch (decideEntry(link, identity)) {
      case 'confirm-player': {
        const p = playerOf(link.playerId);
        return confirmScreen(app, p, { onYes: () => startProfile(p), onNo: () => { link = {}; route(); } });
      }
      case 'switch-player': {
        const p = playerOf(link.playerId);
        return switchScreen(app, playerOf(identity.playerId), p, {
          onYes: () => { state.reset(); startProfile(p); },
          onNo: () => { link = {}; route(); } });
      }
      case 'pick-player':
        return pickScreen(app, PLAYERS, { onPick: (p) => { link = { ...link, playerId: p.id }; route(); } });
      default:
        return home();
    }
  }

  function startProfile(player) {
    profileScreen(app, player, { onDone: (identity) => {
      state.setIdentity(identity); link = {};
      roleScreen(app, player, identity, { onDone: () => { state.completeMission('role-seen'); home(); } });
    } });
  }

  function goodbye() {
    clear(app).append(el('section', { class: 'screen center' }, el('h1', {}, 'Merci d’avoir joué !')));
  }

  async function home() {
    stopMissions();
    const identity = state.identity();
    const player = playerOf(identity.playerId);
    if (state.hasQuit()) return goodbye();
    if (!state.isMissionDone('role-seen')) return roleScreen(app, player, identity, { onDone: () => { state.completeMission('role-seen'); home(); } });
    const opened = state.openedChapters();
    const chapter = viewChapter && opened.includes(viewChapter) ? viewChapter : state.currentChapter();
    const content = el('div', { class: 'screen' });
    clear(app).append(
      el('header', { class: 'header' }, el('img', { src: img(`avatar-${identity.avatarId}`), alt: '' }),
        el('div', { class: 'who-box' }, el('div', { class: 'who' }, identity.detectiveName), el('div', { class: 'role' }, player.roleName)),
        scanButton(() => openScanner({ win }))),
      ...(opened.length > 1 ? [el('nav', { class: 'tabs' }, opened.map((n) => el('button', { type: 'button',
        class: `btn${n === chapter ? ' selected' : ''}`, onclick: () => { viewChapter = n; home(); } }, `Chapitre ${n}`)))] : []),
      content);
    if (!chapter) {
      content.append(el('h2', {}, 'En attente de l’enquête'), el('p', { class: 'muted' }, 'Scanne le QR code affiché sur l’écran commun pour commencer.'));
      return;
    }
    content.append(el('h2', {}, `Chapitre ${chapter} : ${CHAPTERS[chapter - 1].title}`));
    const box = el('div'); content.append(box);
    stopMissions = await mountMissions(box, { chapter, player, state });
  }

  async function showFinal() {
    const lock = createCaveLock(store, CAVE_CODE);
    if (!lock.isOpen()) { showDoor(lock); return; }
    try { const mod = await import('../ui/cave.js'); mod.mountCave(app, { state }); }
    catch { clear(app).append(el('section', { class: 'screen center' }, el('h1', {}, 'L’atelier secret'), el('p', {}, 'Cette partie du jeu n’est pas encore prête.'))); }
  }

  // La porte reste fermée tant que le code (donné par l'écran commun à la fin de l'enquête) n'a pas été tapé.
  function showDoor(lock) {
    const message = el('p', { class: 'error', role: 'status' });
    const input = el('input', { type: 'tel', inputmode: 'numeric', maxlength: '8', placeholder: 'Code de la porte', 'aria-label': 'Code de la porte' });
    clear(app).append(el('section', { class: 'screen center' },
      el('h1', {}, 'La porte est verrouillée'),
      el('p', {}, 'Terminez l’enquête sur l’écran commun : le code de la porte s’y affichera.'),
      input, message,
      iconButton('ui-yes', 'Ouvrir', () => {
        if (lock.tryOpen(input.value)) showFinal(); else message.textContent = 'Ce n’est pas le bon code.';
      }, 'primary')));
  }
}
