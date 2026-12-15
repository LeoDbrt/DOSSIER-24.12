// Terry : le petit programme du lecteur de badge de la porte des coulisses. Dérouler la boucle à la main ; un convertisseur
// transforme ensuite les minutes en heures (la conversion n'est pas le but de l'énigme).
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { minutesToClock } from '../lib/clock.js';
import { programText } from '../../data/ch5.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'ex. 18 h 20', 'aria-label': 'L’heure d’ouverture' });
  const msg = feedback();
  const minutes = el('input', { type: 'text', inputmode: 'numeric', class: 'answer', autocomplete: 'off', placeholder: 'Minutes affichées par le programme', 'aria-label': 'Nombre de minutes à convertir' });
  const result = el('p', { class: 'converter-result', role: 'status' });
  minutes.addEventListener('input', () => {
    const c = minutesToClock(minutes.value);
    result.textContent = c ? `${minutes.value.trim()} minutes = ${c.h} h ${c.m}` : (minutes.value.trim() ? 'Entre un nombre entier de minutes.' : '');
  });
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'C’est l’heure exacte !', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas la bonne heure. Déroule la boucle pas à pas, puis utilise le convertisseur.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Sur la carte, la porte des coulisses de la scène des lutins s’ouvre avec un badge. Le lecteur calcule l’heure d’ouverture avec ce petit programme, et il s’est arrêté juste après l’affichage.'),
    el('pre', { class: 'bytes code-small', 'aria-label': 'Programme du lecteur de badge' }, programText()),
    el('p', {}, 'Le programme affiche l’heure d’ouverture en minutes depuis minuit. Trouve le nombre affiché, convertis-le, puis écris l’heure.'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel'),
      el('p', {}, 'a % 2 est le reste de la division de a par 2 : 7 % 2 vaut 1 et 8 % 2 vaut 0.')),
    el('div', { class: 'converter' },
      el('h3', {}, 'Convertisseur minutes → heures'),
      minutes, result),
    el('p', {}, 'À quelle heure la porte s’est-elle ouverte ?'),
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
