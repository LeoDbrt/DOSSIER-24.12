// Chiffrements de Terry : binaire -> texte (ASCII) et César.
export function binaryToText(bytes) {
  return String(bytes).trim().split(/\s+/).map((group) => {
    if (!/^[01]{8}$/.test(group)) throw new Error('bad binary');
    return String.fromCharCode(parseInt(group, 2));
  }).join('');
}
export function caesarShift(text, shift) {
  return String(text).toUpperCase().replace(/[A-Z]/g, (ch) =>
    String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26 + 26) % 26 + 65));
}
export function findCaesarShift(cipherWord, plainWord) {
  return ((cipherWord.toUpperCase().charCodeAt(0) - plainWord.toUpperCase().charCodeAt(0)) % 26 + 26) % 26;
}
