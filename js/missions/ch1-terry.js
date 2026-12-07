// Terry (17 ans) : décoder un message binaire (octets -> nombres -> lettres ASCII).
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Le mot décodé' });
  const msg = feedback();
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Mot de passe accepté.', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas le bon mot. Vérifie tes conversions.');
  };
  root.append(
    el('p', { class: 'intro' }, 'Un message est caché dans le badge. Il est écrit en binaire : un mot de 5 lettres, une lettre par groupe de 8 chiffres.'),
    el('pre', { class: 'bytes', 'aria-label': 'Message binaire' }, mission.bytes.split(' ').join('\n')),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel : comment décoder'),
      el('p', {}, 'Chaque colonne d’un groupe de 8 chiffres vaut : 128, 64, 32, 16, 8, 4, 2, 1. Additionne les valeurs là où il y a un 1.'),
      el('p', {}, 'Exemple : 01000001 = 64 + 1 = 65. Dans la table ASCII, A = 65, B = 66… jusqu’à Z = 90.'),
      el('p', {}, 'Tu trouves ainsi une lettre par groupe. Assemble-les pour lire le mot.')),
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
