// Correction tolérante des réponses saisies par les joueurs.
export function normalizeAnswer(input) {
  return String(input ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
export function normalizeDigits(input) {
  return String(input ?? '').replace(/[Oo]/g, '0').replace(/[lI]/g, '1').replace(/\D/g, '');
}
export function checkAnswer(input, accepted) {
  const given = normalizeAnswer(input);
  return given !== '' && accepted.some((a) => normalizeAnswer(a) === given);
}
export function verifyExitCode(input, code) {
  return normalizeDigits(input) === normalizeDigits(code);
}
