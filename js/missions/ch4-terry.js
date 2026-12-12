// Terry : message chiffré par décalage (César). Un mot connu, déjà chiffré dans le dossier, donne le décalage.
import { el } from '../ui/dom.js';
import { checkAnswer } from '../lib/codes.js';
import { createTapGuard } from '../lib/tapguard.js';
import { CAESAR_EXAMPLE } from '../../data/ch4.js';
import { feedback, say } from './common.js';

export function mount(root, { mission, done }) {
  const guard = createTapGuard(400);
  const input = el('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Le chiffre écrit en lettres' });
  const msg = feedback();
  const submit = () => {
    if (!guard()) return;
    if (checkAnswer(input.value, mission.answers)) { say(msg, 'Message déchiffré !', true); setTimeout(() => done(), 600); }
    else say(msg, 'Ce n’est pas le bon mot. Compare le mot connu et sa version chiffrée pour trouver le décalage.');
  };
  const ex = CAESAR_EXAMPLE;
  root.append(
    el('p', { class: 'intro' }, 'Les archives des lutins sont chiffrées : chaque lettre a été décalée dans l’alphabet. Voici le message :'),
    el('pre', { class: 'bytes', 'aria-label': 'Message chiffré' }, mission.cipher),
    el('p', {}, 'Il cache un chiffre, écrit en toutes lettres. Dans le dossier, un mot est déjà chiffré, et tu connais l’original :'),
    el('p', { class: 'known-pair' }, el('strong', {}, mission.knownPlain), ' est devenu ', el('strong', {}, mission.knownCipher), '.'),
    el('p', {}, 'Trouve de combien de lettres on a avancé, puis déchiffre le message.'),
    el('details', { class: 'reminder' },
      el('summary', {}, 'Rappel : le chiffrement par décalage'),
      el('p', {}, 'Chaque lettre est remplacée par celle située plusieurs rangs plus loin dans l’alphabet. Après Z, on reprend à A.'),
      el('p', { class: 'alphabet' }, 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'),
      el('p', {}, `Exemple avec un décalage de ${ex.shift} : ${ex.plain} devient ${ex.cipher} (${[...ex.plain].map((c, i) => `${c}→${ex.cipher[i]}`).join(', ')}).`),
      el('p', {}, 'Pour déchiffrer, on fait l’inverse : on recule du même nombre de lettres.')),
    input,
    el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Valider'),
    msg);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
}
