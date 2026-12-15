// Terry : l'horloge de la porte des coulisses s'est arrêtée. Elle affiche l'heure en binaire : heures puis minutes.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { HORLOGE } from '../../data/ch5.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'ex. 18 h 20', 'aria-label': 'L’heure affichée' });
  const msg = feedback();
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'C’est l’heure exacte !', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas la bonne heure. Convertis chaque groupe de chiffres, heures puis minutes.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Sur la carte, la porte des coulisses de la scène des lutins a un badge. Son horloge s’est arrêtée au moment où quelqu’un l’a ouverte. Elle affiche l’heure en binaire.'),
    el('pre', { class: 'bytes', 'aria-label': 'Heure en binaire' }, `Heures : ${HORLOGE.hours}\nMinutes : ${HORLOGE.minutes}`),
    el('p', {}, 'À quelle heure la porte s’est-elle ouverte ?'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel : lire un nombre binaire'),
      el('p', {}, 'Chaque colonne vaut le double de la colonne de droite : … 32, 16, 8, 4, 2, 1. Additionne les valeurs là où il y a un 1.'),
      el('p', {}, 'Exemple sans rapport : 01010 = 8 + 2 = 10.')),
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
