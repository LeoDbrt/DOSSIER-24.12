// Clavier de l'écran commun : symboles (images) ou chiffres, souris et clavier physique.
import { el, clear } from './dom.js';
import { img } from '../../data/assets.js';

export const pushValue = (values, v, max, unique = false) =>
  (values.length >= max || (unique && values.includes(v)) ? values : [...values, v]);
export const popValue = (values) => values.slice(0, -1);

export function mountKeypad(container, { mode, symbols = [], max, submit, onOk = () => {}, unique = false }) {
  let values = [];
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
  const add = (v) => { values = pushValue(values, v, max, unique); message.textContent = ''; draw(); };
  const erase = () => { values = popValue(values); message.textContent = ''; draw(); };
  const send = () => {
    const result = submit(values);
    message.className = `kp-msg ${result.ok ? 'ok' : 'ko'}`;
    message.textContent = result.ok ? 'Bravo !' : 'Pas tout à fait… essayez encore.';
    if (result.ok) { values = []; draw(); onOk(result); }
  };
  const keys = mode === 'symbols'
    ? symbols.map((s) => el('button', { type: 'button', class: 'kp-key', 'aria-label': s, onclick: () => add(s) }, el('img', { src: img(`symbol-${s}`), alt: '' })))
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => el('button', { type: 'button', class: 'kp-key digit', onclick: () => add(String(d)) }, String(d)));
  const actions = el('div', { class: 'kp-actions' },
    el('button', { type: 'button', class: 'kp-act', onclick: erase }, el('img', { src: img('ui-no'), alt: '' }), 'Effacer'),
    el('button', { type: 'button', class: 'kp-act go', onclick: send }, el('img', { src: img('ui-yes'), alt: '' }), 'Valider'));
  container.append(shown, el('div', { class: 'kp-keys' }, keys), actions, message);
  draw();
  const onKey = (e) => {
    if (e.key === 'Backspace') erase();
    else if (e.key === 'Enter') send();
    else if (mode === 'digits' && /^[0-9]$/.test(e.key)) add(e.key);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
