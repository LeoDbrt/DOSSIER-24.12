// Écran commun (TV) : mur de QR codes, QR du chapitre, tableau d'enquête, saisie des codes.
import { createStore } from '../lib/storage.js';
import { isSymbolSet } from '../lib/symbols.js';
import { TEXTS } from '../../data/texts.js';
import { normalizeDigits, checkAnswer } from '../lib/codes.js';
import { buildPlayerLink, buildChapterLink } from '../lib/links.js';
import { MISSIONS } from '../../data/missions.js';
import { PLAYERS } from '../../data/players.js';
import { CHAPTERS } from '../../data/chapters.js';
import { CODE_ORDER, PROOFS } from '../../data/config.js';
import { el, clear } from '../ui/dom.js';
import { renderQr } from '../ui/qr.js';
import { mountKeypad } from '../ui/keypad.js';
import { createBoard } from '../ui/board.js';
import { mountStage } from '../lib/stage.js';
import { consumeReset } from '../lib/reset.js';

const REGISTRY_SYMBOLS = MISSIONS.filter((m) => m.chapter === 1).map((m) => m.symbol);
const DECOYS = ['candle', 'candy', 'sled', 'mitten', 'moon'];
const KEYPAD_SYMBOLS = ['moon', 'star', 'candy', 'bell', 'mitten', 'snowflake', 'sled', 'tree', 'candle', 'gift'];
const FINAL_CODE = CODE_ORDER.map((p) => MISSIONS.find((m) => m.chapter === 4 && m.digitFor === p).digit).join('');

// Un QR code qui pointe vers « localhost » est illisible pour un téléphone : il faut l'adresse Wi-Fi du PC.
export const isLocalHost = (hostname) => ['localhost', '127.0.0.1', '::1', '[::1]', ''].includes(hostname);

export function acceptCode(stage, input) {
  switch (stage) {
    case 'registry':
      return { ok: Array.isArray(input) && isSymbolSet(input, REGISTRY_SYMBOLS) };
    case 'ch5': {
      const typed = normalizeDigits(Array.isArray(input) ? input.join('') : input);
      return { ok: typed !== '' && typed === FINAL_CODE };
    }
    case 'proof': {
      const accepted = input && PROOFS[input.id];
      return { ok: Boolean(accepted) && checkAnswer(input.answer, accepted) };
    }
    default:
      return { ok: false };
  }
}

export function bootTv(win = window) {
  const app = win.document.getElementById('app');
  mountStage(win, win.document.getElementById('stage'));
  const store = createStore();
  consumeReset(win, store);
  const board = createBoard(store);
  const base = new URL('./', win.location.href).href;
  let view = store.get('tv.view', 'wall');
  let chapter = store.get('tv.chapter', 1);
  let flash = '';
  let stopKeypad = () => {};

  const save = () => { store.set('tv.view', view); store.set('tv.chapter', chapter); };
  const goChapter = (n, message = '') => { chapter = Math.min(6, Math.max(1, n)); flash = message; save(); render(); };

  function renderWall() {
    clear(app).append(el('main', { class: 'wall' },
      el('h1', {}, 'Le Grand Jeu de Noël'),
      el('p', { class: 'sub' }, 'Chaque détective scanne son code avec son téléphone ou sa tablette.'),
      isLocalHost(win.location.hostname)
        ? el('p', { class: 'warn', role: 'alert' }, 'Attention : cette page est ouverte avec « localhost ». Les téléphones ne pourront pas ouvrir les QR codes. Ouvre cette page avec l’adresse Wi-Fi du PC (affichée dans le terminal par npm run dev).')
        : null,
      el('div', { class: 'wall-grid' }, PLAYERS.map((p) => {
        const qr = el('div', { class: 'qr' });
        queueMicrotask(() => renderQr(qr, buildPlayerLink(base, p.id), 300));
        return el('figure', { class: 'wall-card' }, qr, el('figcaption', {}, p.firstName));
      })),
      el('p', { class: 'addr' }, `Adresse encodée : ${base}`),
      el('button', { type: 'button', class: 'big-btn', onclick: () => { view = 'play'; chapter = 1; save(); render(); } }, 'Commencer l’enquête')));
  }

  function entryPanel(panel) {
    stopKeypad();
    if (chapter === 1) {
      panel.append(el('h3', {}, 'Ouvrir le registre : les 5 symboles'), el('p', { class: 'muted' }, TEXTS.tvSymbolsOrder));
      stopKeypad = mountKeypad(panel, { mode: 'symbols', symbols: KEYPAD_SYMBOLS, max: 5, unique: true,
        submit: (v) => acceptCode('registry', v),
        onOk: () => { board.discover('registry', 'suspects-open', ...REGISTRY_SYMBOLS.map((s) => `sym-${s}`)); goChapter(2, 'Le registre est ouvert !'); } });
    } else if (chapter === 5) {
      panel.append(el('h3', {}, 'Code secret du Pôle Nord : 5 chiffres'));
      stopKeypad = mountKeypad(panel, { mode: 'digits', max: 5,
        submit: (v) => acceptCode('ch5', v),
        onOk: () => { board.discover(...[1, 2, 3, 4, 5].map((i) => `digit-${i}`)); goChapter(6, 'La carte du Pôle Nord s’ouvre.'); } });
    } else if (chapter === 2) {
      panel.append(el('h3', {}, 'Preuves du registre'), el('p', { class: 'muted' }, 'Tapez l’heure de la modification, puis le code du studio.'));
      stopKeypad = mountKeypad(panel, { mode: 'digits', max: 3,
        submit: (v) => {
          const hit = Object.keys(PROOFS).find((id) => !board.discovered().includes(id) && acceptCode('proof', { id, answer: v.join('') }).ok);
          return hit ? { ok: true, id: hit } : { ok: false };
        },
        onOk: ({ id }) => {
          board.discover(id);
          const all = Object.keys(PROOFS).every((p) => board.discovered().includes(p));
          if (all) goChapter(3, 'Le registre est réparé !'); else { flash = 'Preuve notée sur le tableau.'; save(); render(); }
        } });
    } else {
      panel.append(el('p', { class: 'muted' }, 'Les indices de ce chapitre se saisissent ici bientôt.'));
    }
  }

  function renderPlay() {
    const qr = el('div', { class: 'qr big' });
    queueMicrotask(() => renderQr(qr, buildChapterLink(base, chapter), 380));
    const boardBox = el('div', { class: 'board' });
    const panel = el('section', { class: 'entry' });
    clear(app).append(el('main', { class: 'play' },
      el('header', { class: 'bar' }, el('h1', {}, `Chapitre ${chapter} : ${CHAPTERS[chapter - 1].title}`),
        el('nav', { class: 'ctl' },
          el('button', { type: 'button', onclick: () => goChapter(chapter - 1) }, 'Chapitre précédent'),
          el('button', { type: 'button', onclick: () => goChapter(chapter + 1) }, 'Chapitre suivant'),
          el('button', { type: 'button', onclick: () => { view = 'wall'; save(); render(); } }, 'Accueil'))),
      el('aside', { class: 'scan' }, qr, el('p', {}, 'Scannez pour ouvrir votre mission'),
        flash ? el('p', { class: 'flash', role: 'status' }, flash) : null),
      boardBox, panel));
    board.render(boardBox);
    entryPanel(panel);
  }

  function render() { stopKeypad(); stopKeypad = () => {}; return view === 'wall' ? renderWall() : renderPlay(); }
  win.document.addEventListener('keydown', (e) => {
    if (view !== 'play' || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' && chapter !== 1 && chapter !== 5) goChapter(chapter + 1);
    if (e.key === 'ArrowLeft' && chapter !== 1 && chapter !== 5) goChapter(chapter - 1);
  });
  render();
}
