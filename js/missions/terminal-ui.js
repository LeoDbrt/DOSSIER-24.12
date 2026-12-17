// Énigme finale de Terry : le terminal de Pompon. Le moteur (js/lib/terminal.js) fait semblant d'être un vrai bash.
// Réussir = lire le message caché ; un bouton donne alors la cachette du cadeau.
import { el } from '../ui/dom.js';
import { TERMINAL } from '../../data/ch6-terminal.js';
import { FINALS } from '../../data/ch6.js';
import { createShell } from '../lib/terminal.js';

export function mountTerminal(root, { done }) {
  const shell = createShell(TERMINAL);
  const out = el('div', { class: 'term-out', role: 'log', 'aria-live': 'polite' });
  const prompt = el('span', { class: 'term-prompt' }, shell.prompt());
  const input = el('input', { class: 'term-in', type: 'text', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go', 'aria-label': 'Ligne de commande' });
  const form = el('form', { class: 'term-line' }, prompt, input);
  const after = el('div', { class: 'term-after' });
  const suggest = el('div', { class: 'term-suggest', hidden: true, 'aria-label': 'Suggestions' });
  const keys = el('div', { class: 'term-keys', role: 'toolbar', 'aria-label': 'Touches utiles du terminal' });
  const term = el('div', { class: 'term' }, out, form);
  const past = []; let cursor = 0; let shown = false;

  const render = (line) => {
    const row = el('div', { class: 'term-row' });
    if (Array.isArray(line)) line.forEach((s) => (typeof s === 'string' ? row.append(s) : row.append(el('span', { class: s.c ? `term-${s.c}` : '' }, s.t))));
    else row.append(line === '' ? '\u00a0' : line);
    out.append(row);
  };
  const scroll = () => { out.scrollTop = out.scrollHeight; };
  const echo = (text) => out.append(el('div', { class: 'term-row term-cmd' }, el('span', { class: 'term-prompt' }, prompt.textContent), text));

  shell.banner.forEach(render);
  render('');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    echo(text);
    hideSuggest();
    input.value = '';
    if (text.trim() !== '') { past.push(text); cursor = past.length; }
    const r = shell.exec(text);
    if (r.clear) out.replaceChildren();
    r.lines.forEach(render);
    prompt.textContent = shell.prompt();
    scroll();
    if (r.found && !shown) {
      shown = true;
      after.append(el('p', { class: 'feedback ok' }, 'Message trouvé !'),
        el('button', { type: 'button', class: 'btn primary', onclick: () => done() }, 'Voir la cachette de mon cadeau'));
      after.scrollIntoView?.({ block: 'nearest' });
    }
  });
  // Actions partagées par le clavier d'ordinateur et par la barre de touches du téléphone.
  const hideSuggest = () => { suggest.hidden = true; suggest.replaceChildren(); };
  const history = (dir) => {
    if (dir < 0) { if (cursor > 0) { cursor -= 1; input.value = past[cursor]; } }
    else { cursor = Math.min(cursor + 1, past.length); input.value = past[cursor] ?? ''; }
  };
  const tab = () => {
    const r = shell.complete(input.value);
    if (r.line !== input.value) { input.value = r.line; hideSuggest(); return; }
    if (r.options.length < 2) { hideSuggest(); return; }
    suggest.replaceChildren(...r.options.map((o) => el('button', { type: 'button', class: 'term-chip', onpointerdown: (e) => e.preventDefault(),
      onclick: () => { input.value = r.base + o + (o.endsWith('/') ? '' : ' '); hideSuggest(); input.focus(); } }, o)));
    suggest.hidden = false;
  };
  const insert = (text) => {
    const at = input.selectionStart ?? input.value.length;
    input.setRangeText(text, at, input.selectionEnd ?? at, 'end');
    hideSuggest(); input.focus();
  };
  [['Tab', 'Compléter avec Tab', tab], ['▲', 'Commande précédente', () => history(-1)], ['▼', 'Commande suivante', () => history(1)],
    ...['/', '.', '-', '~', '*', '|'].map((c) => [c, `Insérer ${c}`, () => insert(c)])]
    .forEach(([label, aria, run]) => keys.append(el('button', { type: 'button', class: 'term-key', 'aria-label': aria,
      onpointerdown: (e) => e.preventDefault(), onclick: () => { run(); input.focus(); } }, label)));

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); history(-1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); history(1); }
    else if (e.key === 'Tab') { e.preventDefault(); tab(); }
    else if (e.ctrlKey && e.key === 'l') { e.preventDefault(); out.replaceChildren(); }
    else if (e.ctrlKey && e.key === 'c') { e.preventDefault(); echo(`${input.value}^C`); input.value = ''; scroll(); }
  });
  input.addEventListener('input', hideSuggest);
  term.addEventListener('click', () => { if (!getSelection()?.toString()) input.focus(); });

  term.append(suggest, keys);
  root.append(el('p', { class: 'intro' }, FINALS.terry.intro), term, after);
  if (globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches) input.focus();
  return () => {};
}
