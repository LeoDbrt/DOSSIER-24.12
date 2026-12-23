// Dialogue du Père Noël sur l'écran commun : une bulle à la fois, dite par sa voix, le texte s'écrit en même temps.
// On avance au clic, avec Espace, Entrée ou la flèche droite ; jamais tout seul.
// Un navigateur refuse de jouer un son tant que personne n'a touché la page : dans ce cas, le Père Noël attend un premier clic.
import { el } from './dom.js';
import { SILENT } from './sfx.js';
import { SANTA_SVG } from './santa.js';
import { SANTA_NAME, SANTA_LINES } from '../../data/dialogue.js';
import { PLAYERS } from '../../data/players.js';

export const CHAR_MS = 32;

// Espaces insécables avant ! ? : ; pour qu'un signe ne se retrouve jamais seul au début d'une ligne.
export const typo = (t) => t.replace(/ ([!?:;])/g, '\u00a0$1').replace('Il me faut', 'Il\u00a0me\u00a0faut').replace('j’ai besoin', 'j’ai\u00a0besoin');

// Combien de lettres sont déjà dites à la seconde t ? (voice : voir data/dialogue.js)
export function typedAt(voice, t) {
  let done = 0;
  for (const [from, to, words] of voice) {
    if (!words) continue;
    if (t < from) break;
    if (t < to) return done + Math.ceil(words.length * ((t - from) / (to - from)));
    done += words.length + 1; // + l'espace qui suit
  }
  return done;
}
// La bouche bouge pendant les mots, les rires et les soupirs ; elle se ferme pendant les silences.
export const speaksAt = (voice, t) => voice.some(([from, to]) => t >= from && t < to);

// Les voix sont chargées une seule fois, à l'avance (pendant le petit film), pour partir sans attendre.
// Chaque fichier est téléchargé en entier avant de créer le lecteur : dix lecteurs branchés directement sur les fichiers
// gardent chacun une connexion ouverte, et le navigateur bloque à partir du septième.
const clips = new Map(); // fichier -> promesse d'un lecteur (null si le fichier manque)
export function preloadVoices(win, lines = SANTA_LINES) {
  if (typeof win.Audio !== 'function') return;
  for (const { audio } of lines) {
    if (!audio || clips.has(audio)) continue;
    clips.set(audio, win.fetch(audio).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(audio))))
      .then((blob) => new win.Audio(win.URL.createObjectURL(blob)))
      .catch(() => { clips.delete(audio); return null; }));
  }
}
const LOAD_MS = 2500; // au-delà, on n'attend plus la voix : le texte s'écrit sans elle

// Déroulé pur (testable) : `next` finit d'abord d'écrire la bulle, puis passe à la suivante ; après la dernière, c'est fini.
export function createScript(lines) {
  let index = 0; let typed = false;
  return {
    get index() { return index; },
    get typed() { return typed; },
    get last() { return index === lines.length - 1; },
    line: () => lines[index],
    finishTyping() { typed = true; },
    next() {
      if (!typed) { typed = true; return 'complete'; }
      if (index === lines.length - 1) return 'end';
      index += 1; typed = false; return 'line';
    },
    back() { if (index === 0) return false; index -= 1; typed = true; return true; },
  };
}

const C = { red: '#D63B30', redDark: '#A92A21', cream: '#FBF7EF', gold: '#F2B93B', pine: '#2B7A52', deep: '#1B5039', ink: '#14352B', mint: '#8FD0B8',
  brown: '#8A5632', brownDark: '#6E4527', pale: '#E3F0E8' };
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const gift = (x, y, c, r) => `<g transform="translate(${x} ${y})"><rect x="-42" y="-62" width="84" height="62" rx="8" fill="${c}"/><rect x="-48" y="-78" width="96" height="24" rx="8" fill="${c}"/><rect x="-8" y="-78" width="16" height="78" fill="${r}"/><ellipse cx="-17" cy="-88" rx="18" ry="10" fill="${r}" transform="rotate(24 -17 -88)"/><ellipse cx="17" cy="-88" rx="18" ry="10" fill="${r}" transform="rotate(-24 17 -88)"/></g>`;
const GIFT_COLORS = [[C.red, C.cream], [C.gold, C.red], [C.pine, C.gold], [C.mint, C.red], [C.red, C.gold], [C.gold, C.pine], [C.pine, C.cream]];

const PROPS = {
  // Les 7 cadeaux s'effacent un par un et ne laissent que leur contour.
  gifts: (at) => svg(520, 420, GIFT_COLORS.map(([c, r], i) => {
    const x = i < 3 ? 130 + i * 130 : 65 + (i - 3) * 130; const y = i < 3 ? 190 : 360;
    return `<rect x="${x - 45}" y="${y - 78}" width="90" height="78" rx="10" fill="none" stroke="${C.pine}" stroke-width="5" stroke-dasharray="12 10"/><g class="gone" style="animation-delay:${at?.[i] ?? 1 + i * 0.32}s">${gift(x, y, c, r)}</g>`;
  }).join('')),
  // Pas d'étoile ni d'autre symbole sur la couverture : ce serait un indice pour le chapitre 1.
  registry: () => svg(520, 420, `<g transform="rotate(-6 260 210)"><rect x="128" y="42" width="280" height="346" rx="22" fill="${C.brownDark}"/><rect x="142" y="56" width="254" height="318" rx="10" fill="${C.cream}"/><rect x="114" y="30" width="270" height="340" rx="22" fill="${C.brown}"/><rect x="114" y="30" width="44" height="340" rx="18" fill="${C.brownDark}"/><circle cx="272" cy="158" r="58" fill="${C.gold}"/><circle cx="272" cy="158" r="40" fill="none" stroke="${C.cream}" stroke-width="8"/><rect x="202" y="262" width="140" height="18" rx="9" fill="${C.gold}"/><rect x="226" y="296" width="92" height="14" rx="7" fill="${C.gold}"/></g>`),
  // Une silhouette, sans aucun signe distinctif : on ne montre pas un suspect.
  elf: () => svg(520, 420, `<g fill="${C.ink}"><path d="M150 214 L260 24 L370 214 Z"/><circle cx="260" cy="24" r="17"/><path d="M152 236 L92 208 L160 284 Z"/><path d="M368 236 L428 208 L360 284 Z"/><circle cx="260" cy="238" r="106"/><path d="M116 420 C116 344 176 318 260 318 C344 318 404 344 404 420 Z"/></g><text x="260" y="286" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="150" fill="${C.gold}">?</text>`),
  search: () => svg(520, 420, `<rect x="330" y="262" width="150" height="40" rx="20" fill="${C.brownDark}" transform="rotate(45 330 282)"/><circle cx="226" cy="194" r="142" fill="${C.pale}"/>${gift(230, 246, C.red, C.gold).replace('translate(230 246)', 'translate(226 262) scale(1.500)')}<circle cx="226" cy="194" r="142" fill="none" stroke="${C.gold}" stroke-width="26"/>`),
  phone: () => svg(520, 420, `<rect x="262" y="66" width="226" height="306" rx="26" fill="${C.ink}"/><rect x="280" y="86" width="190" height="266" rx="12" fill="${C.pine}"/><rect x="300" y="112" width="150" height="24" rx="12" fill="${C.cream}"/><rect x="300" y="154" width="150" height="110" rx="14" fill="${C.mint}"/><rect x="318" y="286" width="114" height="40" rx="20" fill="${C.red}"/><rect x="62" y="116" width="168" height="288" rx="28" fill="${C.ink}"/><rect x="76" y="136" width="140" height="246" rx="14" fill="${C.cream}"/><rect x="92" y="156" width="108" height="18" rx="9" fill="${C.pine}"/><rect x="92" y="190" width="108" height="92" rx="12" fill="${C.gold}"/><rect x="104" y="306" width="84" height="34" rx="17" fill="${C.red}"/>`),
  tv: (at) => svg(520, 420, `<rect x="40" y="60" width="440" height="276" rx="26" fill="${C.ink}"/><rect x="60" y="80" width="400" height="236" rx="12" fill="${C.deep}"/><rect x="190" y="336" width="140" height="22" fill="${C.ink}"/><rect x="140" y="356" width="240" height="22" rx="11" fill="${C.ink}"/>${[0, 1, 2].map((i) => `<rect x="${106 + i * 108}" y="112" width="92" height="104" rx="18" fill="${C.cream}"/><circle class="tap" style="animation-delay:${at?.[i] ?? 0.8 + i * 0.6}s" cx="${152 + i * 108}" cy="164" r="22" fill="${C.gold}"/>`).join('')}<rect x="180" y="240" width="160" height="50" rx="25" fill="${C.red}"/>`),
  hint: () => svg(520, 420, `<g stroke="${C.gold}" stroke-width="16" stroke-linecap="round"><path d="M260 14 V44"/><path d="M104 74 L126 96"/><path d="M416 74 L394 96"/><path d="M46 214 H78"/><path d="M474 214 H442"/></g><path d="M260 76 C178 76 130 136 130 200 C130 258 176 276 190 326 H330 C344 276 390 258 390 200 C390 136 342 76 260 76 Z" fill="${C.gold}"/><path d="M226 326 V244 L260 210 L294 244 V326" fill="none" stroke="${C.cream}" stroke-width="12" stroke-linejoin="round"/><rect x="192" y="326" width="136" height="28" rx="14" fill="${C.brownDark}"/><rect x="206" y="360" width="108" height="26" rx="13" fill="${C.brown}"/>`),
  // Cinq cases vides : les vrais symboles restent à trouver.
  symbols: (at) => svg(520, 420, Array.from({ length: 5 }, (_, i) => {
    const x = i < 3 ? 100 + i * 160 : 180 + (i - 3) * 160; const y = i < 3 ? 120 : 290;
    return `<g class="slot" style="animation-delay:${at?.[i] ?? 0.3 + i * 0.22}s"><rect x="${x - 68}" y="${y - 68}" width="136" height="136" rx="30" fill="${C.pine}"/><text x="${x}" y="${y + 30}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="88" fill="${C.cream}">?</text></g>`;
  }).join('')),
};

function propNode(name, at) {
  if (!name) return null;
  if (name === 'names') {
    return el('ul', { class: 'say-names' }, PLAYERS.map((p, i) => el('li', { style: `animation-delay:${at?.[i] ?? 0.2 + i * 0.35}s` }, p.firstName)));
  }
  const box = el('div', { class: 'say-draw' });
  box.innerHTML = PROPS[name](at); // dessins fixes, écrits plus haut dans ce fichier
  return box;
}

// Bruitage de chaque élément qui bouge dans l'image, discret : la voix doit rester devant. (gamme montante pour les prénoms)
const PROP_SOUNDS = { gifts: ['poof', 0.3, [1, 1.12, 0.94, 1.19, 1.06, 1.26, 0.89]], tv: ['key', 0.55, [1, 1.1, 1.2]],
  symbols: ['pop', 0.4, [0.9, 1, 1.1, 1.2, 1.3]], names: ['ting', 0.35, [1, 1.125, 1.25, 1.5, 1.667]] };

// Affiche le dialogue dans `container`. onDone() est appelé après la dernière bulle ou avec « Passer » (Échap).
export function mountDialogue(win, container, { lines = SANTA_LINES, onDone = () => {}, sfx = SILENT } = {}) {
  const script = createScript(lines);
  const reduced = Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const santa = el('div', { class: 'say-santa' });
  santa.innerHTML = SANTA_SVG;
  const prop = el('div', { class: 'say-prop' });
  const shown = el('span', {}); const rest = el('span', { class: 'say-rest' });
  const text = el('p', { class: 'say-text', 'aria-live': 'polite' }, shown, rest);
  const dots = el('div', { class: 'say-dots', 'aria-hidden': 'true' }, lines.map(() => el('i', {})));
  const back = el('button', { type: 'button', class: 'say-back' }, 'Retour');
  const again = el('button', { type: 'button', class: 'say-back' }, 'Réécouter');
  const next = el('button', { type: 'button', class: 'big-btn say-next' }, 'Suivant');
  const skip = el('button', { type: 'button', class: 'intro-skip say-skip' }, 'Passer');
  const bubble = el('div', { class: 'say-bubble' }, el('strong', { class: 'say-name' }, SANTA_NAME), text, el('div', { class: 'say-foot' }, dots, back, again, next));
  const root = el('div', { class: 'say' }, el('div', { class: 'say-hill', 'aria-hidden': 'true' }), prop, santa, bubble, skip);
  container.append(root);
  preloadVoices(win, lines);

  let timer = 0; let over = false; let ready = false;
  let waiting = false; // vrai tant que le navigateur attend un premier clic pour autoriser le son
  let sound = null; let turn = 0;
  const arm = setTimeout(() => { ready = true; }, 350); // un double-clic sur « Passer » du film ne saute pas la première bulle

  const quiet = () => { turn += 1; clearInterval(timer); if (sound) { sound.pause(); sound = null; } root.classList.remove('talking'); };
  const write = (n) => { const t = typo(script.line().text); shown.textContent = t.slice(0, n); rest.textContent = t.slice(n); };
  const showAll = () => { script.finishTyping(); write(Infinity); };

  // Sans voix (fichier absent) : le texte s'écrit à vitesse constante.
  const typeAlone = () => {
    clearInterval(timer);
    if (script.typed || reduced) { showAll(); return; }
    let n = 0; root.classList.add('talking'); write(0);
    timer = setInterval(() => {
      n += 1;
      if (!script.typed) write(n);
      if (script.typed || n >= script.line().text.length) { clearInterval(timer); root.classList.remove('talking'); showAll(); }
    }, CHAR_MS);
  };
  const speak = () => {
    quiet();
    const mine = turn; const { audio, voice } = script.line();
    if (script.typed || reduced) showAll(); else write(0); // la fin du texte est invisible mais déjà placée : les mots ne sautent pas de ligne
    if (!audio || !voice || !clips.has(audio)) { typeAlone(); return; }
    Promise.race([clips.get(audio), new Promise((ok) => { setTimeout(ok, LOAD_MS, null); })]).then((clip) => {
      if (mine !== turn) return;
      if (!clip) { typeAlone(); return; }
      sound = clip; clip.currentTime = 0;
      const cues = [...(script.line().at ?? [])]; const [name, gain, rates] = PROP_SOUNDS[script.line().prop] ?? [];
      const follow = () => {
        while (cues.length && clip.currentTime >= cues[0]) { cues.shift(); if (name) sfx.play(name, { gain, rate: rates[rates.length - cues.length - 1] ?? 1 }); }
        if (!script.typed) write(typedAt(voice, clip.currentTime));
        root.classList.toggle('talking', !clip.paused && speaksAt(voice, clip.currentTime));
        if (clip.ended) { clearInterval(timer); showAll(); }
      };
      clip.play().then(() => { if (mine === turn) timer = setInterval(follow, 40); }, (err) => {
        if (mine !== turn) return;
        if (err?.name === 'NotAllowedError') hold(); else typeAlone();
      });
    });
  };
  // Le navigateur bloque le son : on attend un clic au lieu de parler dans le vide.
  const hold = () => {
    quiet(); waiting = true; root.classList.add('waiting');
    shown.textContent = 'Le Père Noël vous appelle…'; rest.textContent = '';
    again.hidden = true; next.textContent = 'Répondre';
  };
  const draw = () => {
    const line = script.line();
    prop.replaceChildren(...[propNode(line.prop, line.audio ? line.at : null)].filter(Boolean));
    root.classList.toggle('solo', !line.prop);
    if (line.prop && line.prop !== 'names') sfx.play('pop', { gain: 0.5 });
    [...dots.children].forEach((d, i) => { d.className = i === script.index ? 'on' : i < script.index ? 'past' : ''; });
    back.hidden = script.index === 0;
    again.hidden = !line.audio;
    next.textContent = script.last ? 'C’est parti !' : 'Suivant';
    speak();
  };
  const stop = () => { over = true; quiet(); clearTimeout(arm); win.removeEventListener('keydown', onKey); };
  const finish = () => { if (over) return; stop(); onDone(); };
  const forward = () => {
    if (over || !ready) return;
    if (waiting) { waiting = false; root.classList.remove('waiting'); draw(); return; }
    const what = script.next();
    if (what === 'end') finish(); else if (what === 'complete') showAll(); else draw(); // « complete » : le texte s'affiche en entier, la voix continue
  };
  const backward = () => { if (!over && ready && !waiting && script.back()) draw(); };
  const replay = () => { if (!over && ready && !waiting) draw(); };
  function onKey(e) {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    // Un bouton choisi au clavier (Tab) garde son action normale.
    if (e.target?.closest?.('button') && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key === 'Escape') { e.preventDefault(); finish(); }
    else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); forward(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); backward(); }
  }
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (e.detail > 0) btn?.blur(); // après un clic de souris, Espace doit de nouveau avancer
    if (btn === skip) finish(); else if (btn === back) backward(); else if (btn === again) replay(); else forward();
  });
  win.addEventListener('keydown', onKey);
  if (lines[0].audio && win.navigator?.userActivation?.hasBeenActive === false) { root.classList.add('solo'); back.hidden = true; hold(); }
  else draw();
  return { stop: () => { stop(); root.remove(); } };
}
