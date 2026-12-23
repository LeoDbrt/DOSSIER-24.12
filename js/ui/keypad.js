// Clavier de l'écran commun : symboles (images) ou chiffres, souris et clavier physique.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';
import { SILENT } from './sfx.js';

export const pushValue = (values, v, max, unique = false) =>
  (values.length >= max || (unique && values.includes(v)) ? values : [...values, v]);
export const popValue = (values) => values.slice(0, -1);
// Après un code refusé, la saisie suivante repart de zéro : sinon un enfant ajoute ses chiffres à ceux du code faux (111 puis 906 donne 119).
export const addAfterMiss = (values, v, max, unique, stale) => pushValue(stale ? [] : values, v, max, unique);
export const WRONG_CLEAR_MS = 2500;

export function mountKeypad(container, { mode, symbols = [], max, submit, onOk = () => {}, unique = false, sfx = SILENT }) {
  let values = [];
  let stale = false; // vrai juste après un code refusé
  let wipe = null;
  const shown = el('div', { class: 'kp-shown', 'aria-live': 'polite' });
  const message = el('p', { class: 'kp-msg', role: 'status' });
  const draw = () => {
    clear(shown);
    for (let i = 0; i < max; i++) {
      const v = values[i];
      shown.append(el('span', { class: `kp-slot${v !== undefined ? ' filled' : ''}` },
        v === undefined ? '' : mode === 'symbols' ? el('img', { src: img(`symbol-${v}`), alt: v }) : String(v)));
    }
  };
  const settle = () => { clearTimeout(wipe); wipe = null; };
  const add = (v) => {
    settle(); const fresh = stale; stale = false;
    const before = fresh ? [] : values;
    values = addAfterMiss(values, v, max, unique, fresh);
    if (values.length > before.length) sfx.play('key', { rate: 1 + 0.06 * (values.length - 1) }); // la note monte à chaque case remplie
    message.textContent = '';
    draw();
  };
  const erase = () => { if (values.length) sfx.play('erase'); settle(); stale = false; values = popValue(values); message.textContent = ''; draw(); };
  const eraseAll = () => { if (values.length) sfx.play('erase', { rate: 0.8 }); settle(); stale = false; values = []; message.textContent = ''; draw(); };
  const send = () => {
    settle();
    const result = submit(values);
    message.className = `kp-msg ${result.ok ? 'ok' : 'ko'}`;
    message.textContent = result.ok ? 'Bravo !' : (result.message ?? 'Pas tout à fait… essayez encore.');
    if (result.ok) { values = []; stale = false; draw(); onOk(result); return; }
    sfx.play('wrong');
    // Code refusé : le message reste lisible, puis les cases se vident toutes seules.
    stale = true;
    wipe = setTimeout(() => { values = []; stale = false; wipe = null; draw(); }, WRONG_CLEAR_MS);
  };
  const keys = mode === 'symbols'
    ? symbols.map((s) => el('button', { type: 'button', class: 'kp-key', 'aria-label': s, onclick: () => add(s) }, el('img', { src: img(`symbol-${s}`), alt: '' })))
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => el('button', { type: 'button', class: 'kp-key digit', onclick: () => add(String(d)) }, String(d)));
  const actions = el('div', { class: 'kp-actions' },
    el('button', { type: 'button', class: 'kp-act', onclick: erase }, el('img', { src: img('ui-no'), alt: '' }), 'Effacer'),
    el('button', { type: 'button', class: 'kp-act kp-all', onclick: eraseAll }, 'Tout effacer'),
    el('button', { type: 'button', class: 'kp-act go', onclick: send }, el('img', { src: img('ui-yes'), alt: '' }), 'Valider'));
  container.append(shown, el('div', { class: 'kp-keys' }, keys), actions, message);
  draw();
  const onKey = (e) => {
    if (e.key === 'Backspace') erase();
    else if (e.key === 'Enter') send();
    else if (mode === 'digits' && /^[0-9]$/.test(e.key)) add(e.key);
  };
  document.addEventListener('keydown', onKey);
  return () => { settle(); document.removeEventListener('keydown', onKey); };
}
