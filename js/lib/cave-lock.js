// Verrou de la porte du sous-sol : les appareils ne se parlent pas, donc l'ouverture se fait par un code
// (affiché sur l'écran commun à la fin de l'enquête). Une fois ouvert, l'appareil s'en souvient.
import { verifyExitCode } from './codes.js';

export function createCaveLock(store, code) {
  return {
    isOpen: () => store.get('cave.open', false) === true,
    tryOpen(input) {
      if (!verifyExitCode(input, code) || String(input ?? '').replace(/\D/g, '') === '') return false;
      store.set('cave.open', true);
      return true;
    },
  };
}
