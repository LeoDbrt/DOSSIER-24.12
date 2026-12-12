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

// Chapitre 2 : une seule suite qui s'allonge d'une note à chaque manche.
export function createGrowingSequence(length, rng = Math.random) {
  return Array.from({ length }, () => Math.min(PADS - 1, Math.floor(rng() * PADS)));
}
// tap() renvoie 'partial', 'wrong' (on rejoue la même manche), 'round' (manche réussie) ou 'complete'.
export function createGrowingGame(sequence) {
  let round = 1;
  let taps = [];
  return {
    round: () => round,
    current: () => sequence.slice(0, round),
    restart: () => { taps = []; },
    tap(pad) {
      taps = [...taps, pad];
      const result = checkTaps(sequence.slice(0, round), taps);
      if (result === 'partial') return 'partial';
      taps = [];
      if (result === 'wrong') return 'wrong';
      if (round === sequence.length) return 'complete';
      round += 1;
      return 'round';
    },
  };
}

// Chapitre 4 : trois manches indépendantes (3, 4 puis 5 notes), une suite différente à chaque manche.
export const createRoundSequences = (rng = Math.random) => ROUND_LENGTHS.map((_, i) => createSequence(i + 1, rng));
// tap() renvoie 'partial', 'wrong' (on rejoue la même manche), 'round' (manche réussie) ou 'complete'.
export function createRoundsGame(sequences) {
  let round = 1;
  let taps = [];
  return {
    round: () => round,
    rounds: () => sequences.length,
    current: () => sequences[round - 1],
    restart: () => { taps = []; },
    tap(pad) {
      taps = [...taps, pad];
      const result = checkTaps(sequences[round - 1], taps);
      if (result === 'partial') return 'partial';
      taps = [];
      if (result === 'wrong') return 'wrong';
      if (round === sequences.length) return 'complete';
      round += 1;
      return 'round';
    },
  };
}
