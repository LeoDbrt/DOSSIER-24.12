// Énigme finale de Céline : un Mastermind avec des flacons de salle de bain, puis la buée d'un miroir à essuyer.
// Réussir donne la cachette du cadeau (à l’étage). La combinaison change à chaque partie.
import { el, clear } from '../ui/dom.js';
import { img, imgPortrait } from '../../data/assets.js';
import { FINALS, MASTERMIND } from '../../data/ch6.js';
import { randomSecret, score, isWin } from '../lib/mastermind.js';
import { mountFog } from '../ui/fog.js';
import { feedback, say } from './common.js';

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

export function mountMastermind(root, { mission, state, done }, rng = Math.random) {
  const M = MASTERMIND;
  const ids = M.products.map((p) => p.id);
  const product = (id) => M.products.find((p) => p.id === id);
  // Reprise après rechargement : même combinaison secrète, mêmes essais (sinon on repart d'une partie neuve).
  const keepKey = 'game';
  const saved = state?.draft(mission.id, keepKey, null);
  const valid = saved && Array.isArray(saved.secret) && saved.secret.length === M.size && saved.secret.every((x) => ids.includes(x))
    && Array.isArray(saved.tries) && saved.tries.every((t) => Array.isArray(t.guess) && t.guess.every((x) => ids.includes(x)));
  let secret = valid ? saved.secret : randomSecret(ids, M.size, rng);
  let slots = Array(M.size).fill(null);
  let tries = valid ? saved.tries : [];
  const keep = (won = false) => state?.saveDraft(mission.id, keepKey, { secret, tries, won });

  const chip = (id, cls = '') => {
    const p = product(id);
    return el('span', { class: `mm-chip ${cls}`, style: `background:${p.color};color:${p.ink}`, role: 'img', 'aria-label': p.label, title: p.label }, p.ab);
  };
  const msg = feedback();
  const count = el('p', { class: 'muted mm-count' });
  const palette = el('div', { class: 'mm-palette' });
  const guess = el('div', { class: 'mm-guess' });
  const history = el('ol', { class: 'mm-history' });
  const testBtn = el('button', { type: 'button', class: 'btn primary', disabled: true }, 'Tester cette combinaison');
  const clearBtn = el('button', { type: 'button', class: 'btn' }, 'Effacer');

  const draw = () => {
    clear(palette); clear(guess);
    M.products.forEach((p) => {
      const used = slots.includes(p.id);
      palette.append(el('button', { type: 'button', class: 'mm-bottle', disabled: used || slots.every(Boolean), 'aria-label': `Ajouter ${p.label}`,
        onclick: () => { const k = slots.indexOf(null); if (k >= 0) { slots[k] = p.id; msg.textContent = ''; draw(); } } }, chip(p.id), el('span', { class: 'mm-name' }, p.label)));
    });
    slots.forEach((id, k) => guess.append(el('button', { type: 'button', class: `mm-slot${id ? ' full' : ''}`, 'aria-label': id ? `Retirer ${product(id).label}` : `Emplacement ${k + 1} vide`,
      onclick: () => { if (id) { slots[k] = null; draw(); } } }, id ? chip(id) : String(k + 1))));
    testBtn.disabled = !slots.every(Boolean);
    count.textContent = `Essai ${Math.min(tries.length + 1, M.maxTries)} sur ${M.maxTries}`;
    clear(history);
    [...tries].reverse().forEach((t, k) => history.append(el('li', { class: 'mm-try' },
      el('span', { class: 'mm-n' }, `${tries.length - k}.`),
      el('span', { class: 'mm-chips' }, t.guess.map((id) => chip(id))),
      el('span', { class: 'mm-result' },
        el('span', { class: 'mm-pegs', 'aria-hidden': 'true' }, [...Array(t.well).fill('well'), ...Array(t.misplaced).fill('mis')].map((c) => el('i', { class: `peg ${c}` }))),
        `${plural(t.well, 'bien placé', 'bien placés')}, ${plural(t.misplaced, 'mal placé', 'mal placés')}`))));
  };

  const mirror = () => {
    clear(root);
    root.append(el('p', { class: 'intro' }, M.mirror));
    mountFog(root, { src: img(FINALS.celine.hideout.image), portraitSrc: imgPortrait(FINALS.celine.hideout.image), alt: 'Ce que cache le miroir', onClear: () => done() });
  };
  const test = () => {
    if (!slots.every(Boolean)) return;
    const result = score(secret, slots);
    tries.push({ guess: [...slots], ...result });
    if (isWin(result, M.size)) { keep(true); mirror(); return; }
    slots = Array(M.size).fill(null);
    if (tries.length >= M.maxTries) {
      say(msg, M.lost);
      secret = randomSecret(ids, M.size, rng); tries = [];
      keep();
    } else { keep(); say(msg, `${plural(result.well, 'flacon bien placé', 'flacons bien placés')}, ${plural(result.misplaced, 'flacon mal placé', 'flacons mal placés')}.`, true); }
    draw();
  };
  testBtn.addEventListener('click', test);
  clearBtn.addEventListener('click', () => { slots = Array(M.size).fill(null); msg.textContent = ''; draw(); });

  root.append(
    el('p', { class: 'intro' }, FINALS.celine.intro),
    el('h3', { class: 'clue-title' }, 'Les flacons'), palette,
    el('h3', { class: 'clue-title' }, 'Ton essai'), guess,
    el('div', { class: 'mm-actions' }, testBtn, clearBtn), msg,
    count, history);
  draw();
  if (valid && saved.won) mirror();
  return () => {};
}
