// Page du meneur de jeu : réponses, ressources à préparer, tests avant le jour J.
import { el, clear } from '../ui/dom.js';
import { renderQr } from '../ui/qr.js';
import { createStore } from '../lib/storage.js';
import { createAudioPlayer } from '../ui/audio.js';
import { answerSheet } from '../lib/answers.js';
import { runDiagnostics } from '../lib/diagnostics.js';
import { prepareSimulation } from '../lib/simulation.js';
import { buildPlayerLink, buildChapterLink, buildFinalLink, buildSubstituteLink } from '../lib/links.js';
import { melodyToWav } from '../lib/wav.js';
import { PLAYERS } from '../../data/players.js';
import { CHAPTERS } from '../../data/chapters.js';
import { MISSIONS } from '../../data/missions.js';
import { EXIT_CODE, CAVE_CODE } from '../../data/config.js';
import { IMAGES, AUDIO } from '../../data/assets.js';
import { NOTES } from '../../data/notes.js';
import { VOICES, VOICE_PENDING, VOICE_BUTTONS } from '../../data/voices.js';
import { MATERIAL } from '../../data/material.js';

const TABS = [['reponses', 'Réponses'], ['ressources', 'Ressources'], ['tests', 'Tests']];

export function bootAdmin(win = window) {
  const app = win.document.getElementById('app');
  const store = createStore();
  const player = createAudioPlayer();
  const base = new URL('./', win.location.href).href;
  const card = (title, ...children) => el('section', { class: 'card' }, title ? el('h2', {}, title) : null, ...children);

  function answers() {
    return [
      card('À garder sous la main',
        el('p', {}, 'Code pour quitter le jeu (Charly et Lou) : ', el('strong', { class: 'code' }, EXIT_CODE)),
        el('p', {}, 'Si Charly quitte le jeu : fais scanner à Terry le QR « Charly parti » (section QR codes), puis tape le code ci-dessus sur la carte qui apparaît. Sans ce QR, Terry ne voit rien de tout ça.'),
        el('p', {}, 'Code de la porte du sous-sol (QR de l’atelier secret) : ', el('strong', { class: 'code' }, CAVE_CODE)),
        el('ul', {}, PLAYERS.filter((p) => p.giftAtMinute).map((p) => el('li', {}, `Cadeau de ${p.firstName} : vers ${p.giftAtMinute} min`)),
          el('li', {}, 'Les autres cadeaux : à la fin, puis les 2 bonus')),
        el('p', { class: 'no-print' },
          el('button', { type: 'button', class: 'small', onclick: () => win.document.querySelectorAll('.chapter-fold').forEach((d) => { d.open = true; }) }, 'Tout ouvrir'),
          el('button', { type: 'button', class: 'small', onclick: () => win.document.querySelectorAll('.chapter-fold').forEach((d) => { d.open = false; }) }, 'Tout fermer'))),
      ...answerSheet().map((c) => el('details', { class: 'card chapter-fold', 'data-chapter': String(c.n) },
        el('summary', {}, el('h2', {}, `Chapitre ${c.n} : ${c.title}`), el('span', { class: 'muted' }, c.minutes)),
        c.tv.map((t) => el('p', { class: 'tv-code' }, `TV · ${t.label} : `, el('strong', { class: 'code' }, t.code))),
        c.n === 6 ? el('p', { class: 'muted' }, 'Pour répéter, ouvrir la TV directement à une étape : ',
          [['accusation', 'accusation'], ['resolu', 'enquête résolue'], ['cadeaux', 'trois cadeaux (clavier des codes)'], ['porte', 'porte de l’atelier']].map(([k, label], i) =>
            [i ? ' · ' : '', el('a', { href: `${base}index.html?ch6=${k}`, target: '_blank', rel: 'noopener' }, label)]).flat()) : null,
        c.missions.length === 0 ? el('p', { class: 'muted' }, c.tv.length ? 'Pas de mission sur téléphone.' : 'Pas encore construit.') : null,
        c.missions.map((m) => el('article', { class: 'mission-answer', 'data-mission': m.id },
          el('h3', {}, m.player, m.draft ? el('span', { class: 'tag' }, 'brouillon') : null),
          el('p', { class: 'answer-line' }, m.answer),
          m.reward ? el('p', { class: 'muted' }, `Récompense : ${m.reward}`) : null,
          el('details', {}, el('summary', {}, m.hints.length === 1 ? 'L’aide' : 'Les 3 aides'), el('ol', {}, m.hints.map((h) => el('li', {}, h)))))))),
    ];
  }

  const qrFigure = (label, link) => {
    const box = el('div', { class: 'qr' });
    queueMicrotask(() => renderQr(box, link, 200));
    return el('figure', {}, box, el('figcaption', {}, label));
  };

  // Titre et codes restent sur la même page à l'impression.
  const qrGroup = (title, figures) => el('div', { class: 'qr-group' }, el('h3', {}, title), el('div', { class: 'qr-grid' }, figures));

  function soundRow(id) {
    // Voix désactivées : pas de fichier attendu, donc rien à signaler comme manquant.
    if (!VOICE_BUTTONS) return el('li', { class: 'sound' }, el('div', {}, el('code', {}, AUDIO[id].split('/').pop()), el('span', { class: 'tag' }, 'désactivée')), el('p', {}, VOICES[id] ?? 'Texte à écrire'));
    const status = el('span', { class: 'tag' }, '…');
    const play = el('button', { type: 'button', class: 'small', disabled: true, onclick: () => player.play(AUDIO[id]) }, 'Écouter');
    win.fetch(AUDIO[id], { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok, () => false).then((there) => {
      status.textContent = there ? 'présent' : 'manquant';
      status.classList.add(there ? 'ok' : 'ko');
      play.disabled = !there;
    });
    return el('li', { class: 'sound' }, el('div', {}, el('code', {}, AUDIO[id].split('/').pop()), status, play),
      el('p', {}, VOICES[id] ?? 'Texte à écrire'));
  }

  function resources() {
    const done = new Set(store.get('admin.material', []));
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(win.location.hostname);
    return [
      card('Matériel à préparer', el('ul', { class: 'checklist' }, MATERIAL.map((item) => {
        const box = el('input', { type: 'checkbox', onchange: (e) => {
          if (e.target.checked) done.add(item.id); else done.delete(item.id);
          store.set('admin.material', [...done]);
        } });
        box.checked = done.has(item.id);
        return el('li', {}, el('label', {}, box, el('span', {}, el('strong', {}, item.name), el('small', {}, item.detail))));
      }))),
      el('section', { class: 'card printable' }, el('h2', {}, 'QR codes'),
        local ? el('p', { class: 'warn' }, 'Page ouverte en « localhost » : ces QR codes ne marcheront pas sur les téléphones.') : null,
        el('button', { type: 'button', class: 'action no-print', onclick: () => win.print() }, 'Imprimer les QR codes'),
        qrGroup('Joueurs', PLAYERS.map((p) => qrFigure(p.firstName, buildPlayerLink(base, p.id)))),
        qrGroup('Chapitres (secours si la TV pose problème)', CHAPTERS.map((c) => qrFigure(`Chapitre ${c.n}`, buildChapterLink(base, c.n)))),
        qrGroup('Si un joueur quitte le jeu : à faire scanner au remplaçant', [qrFigure('Charly parti', buildSubstituteLink(base, 'charly'))]),
        qrGroup('Porte du sous-sol', qrFigure('Atelier secret', buildFinalLink(base)))),
      card('Voix du Père Noël',
        VOICE_BUTTONS
          ? el('p', { class: 'muted' }, 'Range les enregistrements dans le dossier assets/audio avec exactement ces noms.')
          : el('p', { class: 'muted' }, 'Voix désactivées : Charly a un tuto animé à la place (sans son ni texte). Ces textes restent ici si tu enregistres ta voix un jour : range les mp3 dans assets/audio avec ces noms, puis mets VOICE_BUTTONS à true dans data/voices.js.'),
        el('ul', { class: 'sounds' }, Object.keys(AUDIO).map(soundRow)),
        VOICE_PENDING.map((v) => el('p', {}, el('strong', {}, `${v.label} (pas encore relié au jeu) : `), v.text))),
      card('Images du jeu', el('div', { class: 'images' }, Object.entries(IMAGES).map(([id, path]) =>
        el('a', { href: path, download: path.split('/').pop() }, el('img', { src: path, alt: '', loading: 'lazy' }), el('span', {}, id))))),
      card('Pages du jeu', el('ul', {},
        el('li', {}, el('a', { href: 'index.html', target: '_blank', rel: 'noopener' }, 'Écran commun (TV)')),
        el('li', {}, el('a', { href: 'detective.html', target: '_blank', rel: 'noopener' }, 'Carnet de détective')),
        el('li', {}, el('a', { href: 'print.html', target: '_blank', rel: 'noopener' }, 'Kit d’impression (chapitre 3 et sous-sol)')))),
    ];
  }

  function beep(message) {
    const url = URL.createObjectURL(new Blob([melodyToWav([NOTES.C, NOTES.E, NOTES.G], { stepSec: 0.4 })], { type: 'audio/wav' }));
    player.play(url).then((r) => { message.textContent = r === 'played' ? 'As-tu entendu trois notes ?' : 'Le son n’a pas démarré.'; });
  }

  function tests() {
    let storage = null;
    try { storage = win.localStorage; } catch { /* stockage refusé */ }
    const results = runDiagnostics({ storage, width: win.innerWidth, height: win.innerHeight,
      canPlayAudio: new win.Audio().canPlayType('audio/mpeg') !== '' });
    const soundMessage = el('span', { class: 'muted', role: 'status' });
    const playable = CHAPTERS.filter((c) => {
      const list = MISSIONS.filter((m) => m.chapter === c.n);
      return list.length > 0 && list.every((m) => !m.draft);
    });
    const resetBox = el('div');
    const askReset = () => clear(resetBox).append(el('button', { type: 'button', class: 'action danger', onclick: confirmReset }, 'Remettre cet appareil à zéro'));
    const confirmReset = () => clear(resetBox).append(
      el('p', {}, 'Effacer toute la progression sur cet appareil (TV, carnet et cases cochées) ?'),
      el('button', { type: 'button', class: 'action danger', onclick: () => {
        store.clearPrefix('');
        clear(resetBox).append(el('p', { class: 'ok', role: 'status' }, 'C’est effacé.'));
      } }, 'Oui, tout effacer'),
      el('button', { type: 'button', class: 'action', onclick: askReset }, 'Annuler'));
    askReset();
    return [
      card('Cet appareil', el('ul', { class: 'diag' }, results.map((r) =>
        el('li', { class: r.ok ? 'ok' : 'ko' }, el('strong', {}, `${r.ok ? 'OK' : 'À vérifier'} · ${r.name}`), el('span', {}, r.detail)))),
        el('button', { type: 'button', class: 'action', onclick: () => beep(soundMessage) }, 'Jouer un son'), soundMessage),
      card('Essayer une mission',
        el('p', { class: 'muted' }, 'Avant le jeu seulement : remplace le carnet de cet appareil. La TV n’est pas touchée.'),
        el('div', { class: 'try' }, playable.map((c) => el('div', {}, el('h3', {}, `Chapitre ${c.n}`),
          PLAYERS.map((p) => el('button', { type: 'button', class: 'small', 'data-try': `${p.id}-${c.n}`, onclick: () => {
            prepareSimulation(store, p.id, c.n);
            win.open('detective.html', '_blank', 'noopener');
          } }, p.firstName)))))),
      card('Remise à zéro', resetBox,
        el('p', { class: 'muted' }, 'Pour les téléphones, scanne ce code avec chacun (jamais pendant la partie) :'),
        el('div', { class: 'qr-grid' }, qrFigure('Effacer un téléphone', `${base}detective.html?reset=1`))),
    ];
  }

  function render() {
    const current = TABS.find(([id]) => `#${id}` === win.location.hash)?.[0] ?? 'reponses';
    player.stop();
    const views = { reponses: answers, ressources: resources, tests };
    clear(app).append(
      el('header', {}, el('h1', {}, 'Meneur de jeu'),
        el('nav', {}, TABS.map(([id, label]) => el('a', { href: `#${id}`, class: id === current ? 'selected' : '',
          'aria-current': id === current ? 'page' : false }, label)))),
      el('div', { class: 'view' }, views[current]()));
  }

  win.addEventListener('hashchange', render);
  render();
}
