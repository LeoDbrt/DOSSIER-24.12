// Jeu façon Simon de Lou : 4 pastilles, 3 manches de 3, 4 et 5 notes.
export const PADS = 4;
export const ROUND_LENGTHS = [3, 4, 5];
export function createSequence(round, rng = Math.random) {
  const length = ROUND_LENGTHS[round - 1];
  return Array.from({ length }, () => Math.min(PADS - 1, Math.floor(rng() * PADS)));
}
export function checkTaps(sequence, taps) {
  if (taps.length > sequence.length) return 'wrong';
  for (let i = 0; i < taps.length; i++) if (taps[i] !== sequence[i]) return 'wrong';
  return taps.length === sequence.length ? 'complete' : 'partial';
}
export function playbackIntervalMs(errorCount) {
  return errorCount >= 2 ? 1000 : 700;
}
