// Les 7 notes de la gamme de do (même octave), avec leur lettre (notation anglo-saxonne) et leur nom en solfège.
export const NOTES = {
  C: { solfege: 'do',  hz: 261.63 },
  D: { solfege: 'ré',  hz: 293.66 },
  E: { solfege: 'mi',  hz: 329.63 },
  F: { solfege: 'fa',  hz: 349.23 },
  G: { solfege: 'sol', hz: 392.0 },
  A: { solfege: 'la',  hz: 440.0 },
  B: { solfege: 'si',  hz: 493.88 },
};
// Ordre d'affichage du clavier de référence : do ré mi fa sol la si.
export const KEYBOARD_ORDER = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
