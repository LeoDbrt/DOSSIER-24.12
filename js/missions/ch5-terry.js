// Terry : le petit programme du lecteur de badge de la porte des coulisses. Dérouler la boucle, puis convertir des minutes en heure.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { programText } from '../../data/ch5.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'ex. 18 h 20', 'aria-label': 'L’heure d’ouverture' });
  const msg = feedback();
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'C’est l’heure exacte !', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas la bonne heure. Déroule la boucle pas à pas, puis convertis les minutes en heures.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Sur la carte, la porte des coulisses de la scène des lutins s’ouvre avec un badge. Le lecteur calcule l’heure d’ouverture avec ce petit programme, et il s’est arrêté juste après l’affichage.'),
    el('pre', { class: 'bytes', 'aria-label': 'Programme du lecteur de badge' }, programText()),
    el('p', {}, 'Le programme affiche l’heure d’ouverture en minutes depuis minuit. À quelle heure la porte s’est-elle ouverte ?'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel'),
      el('p', {}, 'a % 2 est le reste de la division de a par 2 : 7 % 2 vaut 1 et 8 % 2 vaut 0.'),
      el('p', {}, 'Une heure = 60 minutes. Exemple sans rapport : 130 minutes = 2 × 60 + 10, soit 2 h 10.')),
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
