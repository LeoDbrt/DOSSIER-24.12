// Écran commun (TV) : mur de QR codes, puis par chapitre ce qu'il faut faire maintenant et les suspects.
import { createStore } from '../lib/storage.js';
import { isSymbolSet } from '../lib/symbols.js';
import { TEXTS } from '../../data/texts.js';
import { normalizeDigits, checkAnswer } from '../lib/codes.js';
import { buildPlayerLink, buildChapterLink } from '../lib/links.js';
import { MISSIONS } from '../../data/missions.js';
import { PLAYERS } from '../../data/players.js';
import { CHAPTERS } from '../../data/chapters.js';
import { CODE_ORDER, PROOFS, CHAPTER_PROOFS, BOOT_CODE, FINAL_CODES, CAVE_CODE } from '../../data/config.js';
import { ACCUSATION, CASE_CLOSED } from '../../data/ch6.js';
import { ROOMS, ENVELOPE_ROOM, BOOT_NEWS, BOOT_ALERT } from '../../data/ch3.js';
import { NOTES } from '../../data/notes.js';
import { melodyToWav } from '../lib/wav.js';
import { img } from '../../data/assets.js';
import { el, clear } from '../ui/dom.js';
import { renderQr } from '../ui/qr.js';
import { mountKeypad } from '../ui/keypad.js';
import { consumeJump } from '../lib/jump.js';
import { createBoard } from '../ui/board.js';
import { BOARD_SECTIONS } from '../../data/board.js';
import { SUSPECTS, EVIDENCES } from '../../data/suspects.js';
import { mountStage, STAGE_W, STAGE_H } from '../lib/stage.js';
import { consumeReset } from '../lib/reset.js';
import { mountIntro, introWanted } from '../ui/intro.js';
import { mountDialogue, preloadVoices } from '../ui/dialogue.js';
import { createSfx } from '../ui/sfx.js';

const REGISTRY_SYMBOLS = MISSIONS.filter((m) => m.chapter === 1).map((m) => m.symbol);
const DECOYS = ['candle', 'candy', 'sled', 'mitten', 'moon'];
const KEYPAD_SYMBOLS = ['moon', 'star', 'candy', 'bell', 'mitten', 'snowflake', 'sled', 'tree', 'candle', 'gift'];
// Cartes des preuves (chapitres 2 et 3) : noms neutres, pour ne rien révéler avant la découverte.
const PROOF_CARDS = { alibi22h: ['Les alibis', '2 chiffres'], studio: ['Le studio pop', '3 chiffres'],
  empreintes: ['Les empreintes', '3 chiffres'], planning: ['Le planning', '3 chiffres'],
  horloge: ['L’horloge', '3 chiffres'], menteur: ['Les déclarations', '3 chiffres'], botte: ['La piste de bottes', '3 chiffres'],
  symbole: ['Les cadeaux fantômes', '3 chiffres'], melodie: ['La berceuse', '3 chiffres'] };
const PROOF_PANELS = { 2: { title: 'Réparez le registre', done: 'Le registre est réparé !' },
  3: { title: 'Rassemblez les traces', done: 'Les traces sont rassemblées !' },
  5: { title: 'Réunissez les 5 preuves', done: 'Les cinq preuves sont réunies !' } };
const FINALISTS = [['terry', 'Terry'], ['celine', 'Céline'], ['johan', 'Johan']];
const EVIDENCE_LABEL = Object.fromEntries(BOARD_SECTIONS.find((b) => b.id === 'evidence').items.map((i) => [i.id, i.label]));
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
    // Annonce de la botte (chapitre 3) : un code lu sur le téléphone de Charly montre le message à tout le monde.
    case 'boot':
      return { ok: Boolean(input) && checkAnswer(input.answer, [BOOT_CODE]) };
    // Chapitre 6 : l'accusation (seul Pompon est le bon coupable) et le code de chaque cadeau retrouvé.
    case 'accuse':
      return { ok: Boolean(input) && input.id === ACCUSATION.culprit };
    case 'final':
      return { ok: Boolean(input) && Object.hasOwn(FINAL_CODES, input.id) && checkAnswer(input.answer, [FINAL_CODES[input.id]]) };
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
  const sfx = createSfx(win, store);
  const board = createBoard(store);
  // Répétition : ?ch6=cadeaux saute à l'étape voulue, avec les preuves des chapitres précédents déjà trouvées.
  const jump = consumeJump(win, store);
  if (jump) board.discover(...EVIDENCES.filter((e) => e.id !== 'accusation' || jump.verdict !== 'accuse').map((e) => e.id));
  const base = new URL('./', win.location.href).href;
  let view = store.get('tv.view', 'wall');
  let chapter = store.get('tv.chapter', 1);
  let flash = '';
  let stopKeypad = () => {};
  let announcing = false;

  const save = () => { store.set('tv.view', view); store.set('tv.chapter', chapter); };
  // Passage au chapitre suivant après un code juste (les boutons « Précédent / Suivant » du meneur restent silencieux).
  const winChapter = (n, message) => { sfx.play('chapter'); goChapter(n, message); };
  const goChapter = (n, message = '') => { chapter = Math.min(6, Math.max(1, n)); flash = message; save(); render(); };

  function renderWall() {
    // Accueil : panneau vert à gauche (titre, bouton), zone claire à droite : tous les QR codes sont sur fond blanc dans la zone claire.
    clear(app).append(el('main', { class: 'wall tv-card' },
      el('span', { class: 'bokeh b1', 'aria-hidden': 'true' }), el('span', { class: 'bokeh b2', 'aria-hidden': 'true' }),
      el('div', { class: 'wall-dark' },
        el('div', { class: 'wall-text' },
          isLocalHost(win.location.hostname)
            ? el('p', { class: 'warn', role: 'alert' }, 'Attention : cette page est ouverte avec « localhost ». Les téléphones ne pourront pas ouvrir les QR codes. Ouvre cette page avec l’adresse Wi-Fi du PC (affichée dans le terminal par npm run dev).')
            : null,
          el('h1', {}, 'Le Grand Jeu de Noël'),
          el('p', { class: 'sub' }, 'Chaque détective scanne son code avec son téléphone ou sa tablette.'),
          el('button', { type: 'button', class: 'big-btn', onclick: () => { view = 'play'; chapter = 1; save(); render(); } }, 'Commencer l’enquête'),
          el('button', { type: 'button', class: 'replay-intro', onclick: () => playIntro() }, 'Revoir l’introduction'),
          el('button', { type: 'button', class: 'replay-intro', onclick: () => playDialogue() }, 'Revoir le message du Père Noël'))),
      el('div', { class: 'wall-grid' }, PLAYERS.map((p) => {
        const qr = el('div', { class: 'qr' });
        queueMicrotask(() => renderQr(qr, buildPlayerLink(base, p.id), 240));
        return el('figure', { class: 'wall-card', 'data-player': p.id }, qr, el('figcaption', {}, p.firstName));
      }))));
  }

  // Moment fort : un message plein écran, qui se ferme tout seul (ou d'un clic).
  function moment(title, text, ms = 5000) {
    const stage = win.document.getElementById('stage');
    if (!stage) return;
    const veil = el('div', { class: 'moment-veil', role: 'status' }, el('h2', {}, title), el('p', {}, text));
    stage.append(veil);
    let gone = false;
    const bye = () => { if (gone) return; gone = true; veil.classList.add('leaving'); setTimeout(() => veil.remove(), 500); };
    veil.addEventListener('click', bye);
    setTimeout(bye, ms);
  }

  // Annonce de la botte : le message apparaît en grand au milieu de l'écran avec un jingle, puis rétrécit jusqu'à sa carte.
  // Tout vit DANS la scène 1920x1080 (mise à l'échelle par stage.js) : l'annonce suit donc la taille de la fenêtre comme le reste.
  // La carte n'a jamais de hauteur imposée : son fond suit son texte, à toutes les tailles.
  function announceBoot() {
    const stage = win.document.getElementById('stage');
    const target = () => app.querySelector('.boot-news');
    const first = target();
    if (!first) return;
    announcing = true;
    first.classList.add('pending');
    const box = stage.getBoundingClientRect();
    const k = box.width / STAGE_W; // échelle actuelle de la scène
    const rect = first.getBoundingClientRect();
    const left = (rect.left - box.left) / k, top = (rect.top - box.top) / k, width = rect.width / k, height = rect.height / k;
    const fly = first.cloneNode(true);
    fly.classList.remove('pending'); fly.classList.add('boot-fly');
    Object.assign(fly.style, { left: `${left}px`, top: `${top}px`, width: `${width}px` });
    fly.style.setProperty('--dx', `${STAGE_W / 2 - (left + width / 2)}px`);
    fly.style.setProperty('--dy', `${STAGE_H / 2 - (top + height / 2)}px`);
    fly.style.setProperty('--s', String(Math.min(1.8, (STAGE_W * 0.9) / width)));
    const veil = el('div', { class: 'boot-veil', role: 'alert' }, el('p', { class: 'boot-veil-title' }, 'Nouveau message du lutin !'), fly);
    stage.append(veil);
    // Jingle : les mêmes notes que sur les téléphones (un simple <audio>, lisible partout).
    const url = win.URL.createObjectURL(new win.Blob([melodyToWav(BOOT_ALERT.notes.map((n) => NOTES[n]), { stepSec: 0.2 })], { type: 'audio/wav' }));
    const jingle = new win.Audio(url);
    const timers = [];
    const ring = (left) => { jingle.currentTime = 0; Promise.resolve(jingle.play()).catch(() => {}); if (left > 1) timers.push(setTimeout(() => ring(left - 1), BOOT_ALERT.notes.length * 200 + 500)); };
    ring(BOOT_ALERT.repeat);
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      timers.forEach(clearTimeout); jingle.pause();
      veil.classList.add('leaving');
      for (const v of ['--dx', '--dy']) fly.style.setProperty(v, '0px');
      fly.style.setProperty('--s', '1');
      const finish = () => { veil.remove(); announcing = false; target()?.classList.remove('pending'); win.URL.revokeObjectURL(url); };
      if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) finish(); else timers.push(setTimeout(finish, 1000));
    };
    timers.push(setTimeout(land, BOOT_ALERT.showMs));
    veil.addEventListener('click', land);
    win.document.addEventListener('keydown', function onKey(e) { if (e.key === 'Escape') { land(); win.document.removeEventListener('keydown', onKey); } });
  }

  // Chapitre 6, « Le verdict » : quatre étapes (accuse -> solved -> gifts -> cave), mémorisées dans tv.verdict.
  // La carte de scan du chapitre n'apparaît qu'à partir des cadeaux : les énigmes finales ne s'ouvrent pas avant.
  const verdictStage = () => store.get('tv.verdict', 'accuse');
  const setVerdict = (next, message = '') => { store.set('tv.verdict', next); flash = message; save(); render(); };

  function verdictPanel(panel) {
    const stage = verdictStage();
    panel.classList.add('verdict', `v-${stage}`);
    if (stage === 'accuse') accusePanel(panel);
    else if (stage === 'solved') solvedPanel(panel);
    else if (stage === 'gifts') giftsPanel(panel);
    else cavePanel(panel);
  }

  function accusePanel(panel) {
    const found = board.discovered();
    // Les preuves sont rappelées sans dire vers qui elles pointent : c'est aux joueurs de raisonner.
    const recap = CHAPTER_PROOFS[5].filter((id) => found.includes(id)).map((id) => EVIDENCE_LABEL[id]);
    let chosen = null; let waiting = false;
    const message = el('p', { class: 'verdict-msg', role: 'alert' });
    const go = el('button', { type: 'button', class: 'big-btn accuse-go', disabled: 'true' }, 'J’accuse !');
    const cards = ACCUSATION.options.map((id) => {
      const s = SUSPECTS.find((x) => x.id === id);
      const card = el('button', { type: 'button', class: 'accuse-card', 'data-suspect': id, 'aria-pressed': 'false',
        onclick: () => {
          if (waiting) return;
          sfx.play('key');
          chosen = id; message.textContent = ''; go.disabled = false; go.removeAttribute('disabled');
          for (const c of cards) { const on = c.dataset.suspect === id; c.classList.toggle('chosen', on); c.setAttribute('aria-pressed', String(on)); }
        } },
        el('img', { src: img(`silhouette-${id}`), alt: '' }),
        el('strong', {}, s.label), el('span', { class: 'place' }, s.place));
      return card;
    });
    go.addEventListener('click', () => {
      if (!chosen || waiting) return;
      const answer = () => {
        waiting = false; panel.classList.remove('suspense');
        if (acceptCode('accuse', { id: chosen }).ok) {
          board.discover('accusation');
          sfx.play('reveal');
          setVerdict('solved', 'Le coupable est démasqué !');
        } else {
          sfx.play('wrong');
          message.textContent = ACCUSATION.wrong[chosen] ?? 'Ce n’est pas lui. Relisez vos preuves.';
          message.className = 'verdict-msg ko';
        }
      };
      // Roulement de tambour avant la réponse. Sans son, la réponse vient tout de suite.
      if (!sfx.play('roll')) { answer(); return; }
      waiting = true; message.textContent = ''; panel.classList.add('suspense');
      const timer = setTimeout(answer, 1750);
      stopKeypad = () => clearTimeout(timer); // si le meneur change d'écran pendant le roulement
    });
    panel.append(el('h2', {}, ACCUSATION.title), el('p', { class: 'help' }, ACCUSATION.intro),
      el('ul', { class: 'marks recap' }, recap.map((m) => el('li', {}, m))),
      el('div', { class: 'accuse-row' }, cards), message, go);
  }

  function solvedPanel(panel) {
    const line = el('p', { class: 'confess-line', 'aria-live': 'polite' });
    const dots = el('ol', { class: 'confess-dots', 'aria-hidden': 'true' }, CASE_CLOSED.lines.map(() => el('li')));
    const next = el('button', { type: 'button', class: 'big-btn confess-next', hidden: 'true' }, 'Continuer');
    const skip = el('button', { type: 'button', class: 'confess-skip' }, 'Passer');
    const stage = el('div', { class: 'confess-stage' }, line, dots);
    panel.append(el('h2', {}, CASE_CLOSED.title),
      el('div', { class: 'confess' }, el('img', { class: 'confess-img', src: img('silhouette-pompon'), alt: '' }), stage), next, skip);
    next.addEventListener('click', () => setVerdict('gifts', 'Trois cadeaux à retrouver !'));
    let timers = [], index = -1;
    stopKeypad = () => { timers.forEach(clearTimeout); timers = []; };
    const show = (i) => {
      index = i; line.textContent = CASE_CLOSED.lines[i];
      line.classList.remove('in'); void line.offsetWidth; line.classList.add('in');
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
    };
    const step = () => {
      if (index + 1 < CASE_CLOSED.lines.length) { show(index + 1); timers.push(setTimeout(step, CASE_CLOSED.lineMs)); }
      else { next.hidden = false; next.removeAttribute('hidden'); skip.hidden = true; }
    };
    // « Passer » : on saute directement à la fin de l'aveu (le texte reste lisible), puis « Continuer » apparaît.
    skip.addEventListener('click', () => {
      timers.forEach(clearTimeout); timers = [];
      show(CASE_CLOSED.lines.length - 1);
      next.hidden = false; next.removeAttribute('hidden'); skip.hidden = true;
    });
    // Cliquer sur le texte passe à la phrase suivante (le meneur peut accélérer).
    stage.addEventListener('click', () => { if (index >= 0 && next.hidden) { timers.forEach(clearTimeout); timers = []; step(); } });
    step();
  }

  function giftsPanel(panel) {
    const found = board.discovered();
    const open = (id) => found.includes(`gift-${id}`);
    panel.classList.add('compact');
    panel.append(el('h2', {}, 'Trois cadeaux à retrouver'),
      el('p', { class: 'help' }, 'Terry, Céline et Johan ont chacun une dernière énigme sur leur téléphone. Les cadeaux sont cachés à l’étage. Chaque cadeau porte une étiquette avec un code à 3 chiffres : une fois le cadeau en main, tapez son code ici.'),
      el('div', { class: 'proofs' }, FINALISTS.map(([id, name]) => el('div', { class: `proof${open(id) ? ' done' : ''}`, 'data-gift': id },
        el('strong', {}, `Cadeau de ${name}`), el('span', {}, open(id) ? '✓ Retrouvé' : 'Code à 3 chiffres')))));
    stopKeypad = mountKeypad(panel, { sfx, mode: 'digits', max: 3,
      submit: (v) => {
        const typed = v.join('');
        const hit = FINALISTS.map(([id]) => id).find((id) => !open(id) && acceptCode('final', { id, answer: typed }).ok);
        return hit ? { ok: true, id: hit } : { ok: false };
      },
      onOk: ({ id }) => {
        board.discover(`gift-${id}`);
        if (FINALISTS.every(([who]) => board.discovered().includes(`gift-${who}`))) { sfx.play('chapter'); setVerdict('cave', 'Tous les cadeaux sont retrouvés !'); }
        else { sfx.play('right'); flash = 'Cadeau noté !'; save(); render(); }
      } });
  }

  function cavePanel(panel) {
    panel.append(el('h2', {}, 'La porte de l’atelier secret'),
      el('p', { class: 'cave-intro' }, 'Descendez au sous-sol, toujours avec un adulte pour Charly. Scannez le QR code collé sur la porte et tapez ce code :'),
      el('div', { class: 'cave-code', 'aria-label': `Code de la porte : ${CAVE_CODE.split('').join(' ')}` }, CAVE_CODE.split('').map((d) => el('span', {}, d))),
      el('p', { class: 'cave-merry' }, 'Joyeux Noël, détectives !'));
  }

  // Remplit le panneau de saisie. Renvoie false si ce chapitre n'a rien à saisir.
  function entryPanel(panel) {
    stopKeypad();
    if (chapter === 1) {
      panel.append(el('h2', {}, 'Ouvrez le registre avec vos 5 symboles'), el('p', { class: 'help' }, TEXTS.tvSymbolsOrder));
      stopKeypad = mountKeypad(panel, { sfx, mode: 'symbols', symbols: KEYPAD_SYMBOLS, max: 5, unique: true,
        submit: (v) => acceptCode('registry', v),
        onOk: () => { board.discover('registry', 'suspects-open', ...REGISTRY_SYMBOLS.map((s) => `sym-${s}`)); winChapter(2, 'Le registre est ouvert !'); moment('Le registre est ouvert…', 'Cinq lutins sont suspects. L’un d’eux a modifié les adresses des cadeaux.'); } });
    } else if (CHAPTER_PROOFS[chapter]) {
      const ids = CHAPTER_PROOFS[chapter];
      const found = board.discovered();
      if (chapter === 3 || chapter === 5) panel.classList.add('compact');
      if (chapter === 3 && store.get('tv.bootNews', false)) panel.classList.add('news');
      if (chapter === 5) panel.classList.add('ch5');
      const info = [
        chapter === 3 ? el('div', { class: 'riddle' }, el('strong', {}, 'Où le lutin a-t-il caché son enveloppe ?'),
          el('p', {}, ROOMS[ENVELOPE_ROOM].riddle)) : null,
        chapter === 3 && store.get('tv.bootNews', false) ? el('div', { class: `boot-news${announcing ? ' pending' : ''}`, role: 'status' },
          el('img', { src: img('scene-boot'), alt: '' }), el('p', {}, BOOT_NEWS)) : null,
        chapter === 5 ? el('img', { class: 'north-map', src: img('scene-north-map'), alt: 'La carte du Pôle Nord : l’atelier secret est verrouillé' }) : null,
        el('div', { class: `proofs${ids.length > 3 ? ' many' : ''}` }, ids.map((id) => {
          const [title, size] = PROOF_CARDS[id];
          return el('div', { class: `proof${found.includes(id) ? ' done' : ''}`, 'data-proof': id },
            el('strong', {}, title), el('span', {}, found.includes(id) ? '✓ Trouvé' : `Code à ${size}`));
        }))].filter(Boolean);
      // Chapitre 5 : carte et preuves à gauche, clavier à droite, pour tenir dans l'écran 1920×1080.
      const keypadHost = chapter === 5 ? el('div', { class: 'keypad-host' }) : panel;
      if (chapter === 5) panel.append(el('h2', {}, PROOF_PANELS[chapter].title), el('div', { class: 'ch5-left' }, info), keypadHost);
      else panel.append(el('h2', {}, PROOF_PANELS[chapter].title), ...info);
      stopKeypad = mountKeypad(keypadHost, { sfx, mode: 'digits', max: 3,
        submit: (v) => {
          const typed = v.join('');
          const hit = ids.find((id) => !board.discovered().includes(id) && acceptCode('proof', { id, answer: typed }).ok);
          if (hit) return { ok: true, id: hit };
          return chapter === 3 && !store.get('tv.bootNews', false) && acceptCode('boot', { answer: typed }).ok ? { ok: true, id: 'boot' } : { ok: false };
        },
        onOk: ({ id }) => {
          if (id === 'boot') { store.set('tv.bootNews', true); flash = 'Message du lutin !'; save(); render(); announceBoot(); return; }
          board.discover(id);
          if (ids.every((p) => board.discovered().includes(p))) winChapter(chapter + 1, PROOF_PANELS[chapter].done);
          else { sfx.play('right'); flash = 'Preuve notée !'; save(); render(); }
        } });
    } else if (chapter === 4) {
      panel.append(el('h2', {}, 'Code secret du Pôle Nord'), el('p', { class: 'help' }, '5 chiffres, un par détective. Chacun lit le sien sur son téléphone, avec sa place dans le code.'));
      stopKeypad = mountKeypad(panel, { sfx, mode: 'digits', max: 5,
        submit: (v) => acceptCode('ch5', v),
        onOk: () => { board.discover(...[1, 2, 3, 4, 5].map((i) => `digit-${i}`)); winChapter(5, 'La carte du Pôle Nord s’ouvre.'); } });
    } else if (chapter === 6) verdictPanel(panel);
    else return false;
    return true;
  }

  const soundLabel = () => (sfx.muted() ? 'Bruitages : non' : 'Bruitages : oui');
  const soundButton = () => {
    const b = el('button', { type: 'button', onclick: () => { sfx.toggle(); b.textContent = soundLabel(); sfx.play('right'); b.blur(); } }, soundLabel());
    return b;
  };

  const qrBox = (size) => {
    const box = el('div', { class: 'qr' });
    queueMicrotask(() => renderQr(box, buildChapterLink(base, chapter), size));
    return box;
  };

  function renderPlay() {
    const suspects = el('section', { class: 'suspect-panel' });
    const panel = el('section', { class: 'entry' });
    const hasEntry = [1, 2, 3, 4, 5, 6].includes(chapter);
    // Avant les cadeaux, le chapitre 6 n'a pas de QR : les énigmes finales ne doivent pas s'ouvrir trop tôt.
    const showScan = chapter !== 6 || ['gifts', 'cave'].includes(verdictStage());
    // Zone claire à gauche : titre du chapitre, sapin dans sa boule à neige, et en bas une zone verte ondulée qui porte le QR code
    // (elle coupe le pied du sapin). Panneau vert à droite : saisie du chapitre et liste des suspects.
    const scanCard = hasEntry && showScan
      ? el('div', { class: 'scan' }, qrBox(240), el('p', {}, 'Scannez pour ouvrir votre mission', el('small', {}, 'avec ton téléphone'))) : null;
    clear(app).append(el('main', { class: `play tv-card${chapter % 2 === 0 ? ' flip' : ''}` },
      el('div', { class: 'tv-light' },
        el('span', { class: 'globe', 'aria-hidden': 'true' }), el('span', { class: 'globe-in', 'aria-hidden': 'true' }),
        el('span', { class: 'bokeh b3', 'aria-hidden': 'true' }), el('span', { class: 'bokeh b4', 'aria-hidden': 'true' }),
        el('img', { class: 'sapin', src: img('scene-sapin'), alt: '' }),
        el('span', { class: 'band', 'aria-hidden': 'true' }),
        el('header', { class: 'bar' },
          el('p', { class: 'kicker' }, `Chapitre ${chapter} sur ${CHAPTERS.length}`), el('h1', {}, CHAPTERS[chapter - 1].title),
          el('p', { class: 'hook' }, CHAPTERS[chapter - 1].hook),
          el('ol', { class: 'steps', 'aria-hidden': 'true' }, CHAPTERS.map((c) =>
            el('li', { class: c.n < chapter ? 'done' : c.n === chapter ? 'now' : '' })))),
        scanCard),
      el('div', { class: 'tv-dark' },
        flash ? el('p', { class: 'flash', role: 'status' }, flash) : null,
        el('div', { class: 'focus' },
          hasEntry ? panel
            : el('div', { class: 'scan-hero' }, qrBox(480), el('p', {}, 'Scannez pour ouvrir votre mission'))),
        el('aside', { class: 'side' }, suspects))),
      // Boutons du meneur de jeu : volontairement discrets, sous la carte (les flèches du clavier marchent aussi).
      el('nav', { class: 'ctl' },
        el('button', { type: 'button', onclick: () => goChapter(chapter - 1) }, '‹ Précédent'),
        el('button', { type: 'button', onclick: () => goChapter(chapter + 1) }, 'Suivant ›'),
        el('button', { type: 'button', onclick: () => { view = 'wall'; save(); render(); } }, 'Accueil'),
        soundButton()));
    board.render(suspects, { hideMarks: chapter === 6 && verdictStage() === 'accuse' });
    if (hasEntry) entryPanel(panel);
  }

  function render() { stopKeypad(); stopKeypad = () => {}; return view === 'wall' ? renderWall() : renderPlay(); }

  // Petit film d'introduction (sans parole) : joué sur l'accueil au premier lancement, puis à la demande.
  function playIntro() {
    clear(app);
    preloadVoices(win); // la voix du Père Noël se charge pendant le film
    mountIntro(win, app, { sfx, onDone: () => { store.set('tv.introSeen', true); playDialogue(); } });
  }
  // Puis le Père Noël explique l'histoire et les règles, avant les QR codes. Il parle même quand le film est sauté.
  function playDialogue() {
    clear(app);
    mountDialogue(win, app, { sfx, onDone: () => { store.set('tv.santaSeen', true); render(); } });
  }

  // Écran de départ. Un navigateur garde une page muette tant que personne ne l'a touchée : ce premier clic autorise le son du film.
  // Il laisse aussi le temps d'installer tout le monde devant la TV avant de lancer.
  function openWith(next) {
    sfx.preload(); preloadVoices(win);
    if (win.navigator.userActivation?.hasBeenActive === true) { next(); return; }
    let gone = false;
    const go = () => { if (gone) return; gone = true; win.removeEventListener('keydown', onKey); sfx.unlock().then(next); };
    const onKey = (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); go(); } };
    win.addEventListener('keydown', onKey);
    clear(app).append(el('main', { class: 'door', onclick: go },
      el('div', { class: 'say-hill', 'aria-hidden': 'true' }), el('img', { class: 'door-tree', src: img('scene-sapin'), alt: '' }),
      el('h1', {}, 'Le Grand Jeu de Noël'),
      el('p', {}, 'Tout le monde est là ? Montez le son de la télé.'),
      el('button', { type: 'button', class: 'big-btn' }, 'Commencer')));
  }

  win.document.addEventListener('keydown', (e) => {
    if (view !== 'play' || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' && chapter !== 1 && chapter !== 4) goChapter(chapter + 1);
    if (e.key === 'ArrowLeft' && chapter !== 1 && chapter !== 4) goChapter(chapter - 1);
  });
  let forced = false;
  try {
    const url = new URL(win.location.href);
    forced = url.searchParams.get('intro') === '1';
    if (forced) { url.searchParams.delete('intro'); win.history.replaceState(null, '', url.pathname + url.search + url.hash); }
  } catch { /* adresse illisible : on garde le comportement normal */ }
  const reducedMotion = Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if (view === 'wall' && !jump && introWanted({ seen: store.get('tv.introSeen', false), forced, reducedMotion })) openWith(playIntro);
  else if (view === 'wall' && !jump && !store.get('tv.santaSeen', false)) openWith(playDialogue);
  else { sfx.preload(); render(); }
}
