// Après son cadeau, un enfant continue (petit rôle) ou quitte (avec le code des grands).
import { el, clear } from './dom.js';
import { iconButton } from './identity.js';
import { verifyExitCode } from '../lib/codes.js';
import { EXIT_CODE } from '../../data/config.js';
import { createTapGuard } from '../lib/tapguard.js';

export function mountQuitChoice(container, { player, state, onContinue }) {
  if (!player.canQuit) { onContinue(); return; }
  const guard = createTapGuard(400);
  const choose = () => clear(container).append(el('div', { class: 'row' },
    iconButton('ui-continue', 'Je continue', () => { if (guard()) onContinue(); }, 'primary'),
    iconButton('ui-quit', 'Je quitte', () => { if (guard()) askCode(); })));
  const askCode = () => {
    const message = el('p', { class: 'error', role: 'status' });
    const input = el('input', { type: 'tel', inputmode: 'numeric', maxlength: '8', placeholder: 'Code des grands', 'aria-label': 'Code' });
    clear(container).append(el('div', { class: 'center' }, input, message,
      el('div', { class: 'row' },
        iconButton('ui-yes', 'Valider', () => {
          if (!guard()) return;
          if (verifyExitCode(input.value, EXIT_CODE)) { state.setQuit(true); clear(container).append(el('h2', {}, 'Merci d’avoir joué !')); }
          else message.textContent = 'Ce n’est pas le bon code.';
        }, 'primary'),
        iconButton('ui-no', 'Retour', () => choose()))));
  };
  choose();
}
