import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createScript, typedAt, speaksAt } from '../js/ui/dialogue.js';
import { SANTA_LINES, POMPON_LINES } from '../data/dialogue.js';
import { SUSPECTS } from '../data/suspects.js';
import { PLAYERS } from '../data/players.js';

test('dialogue : « suivant » finit d’écrire la bulle, puis passe à la suivante, puis termine', () => {
  const s = createScript([{ text: 'a' }, { text: 'b' }]);
  assert.equal(s.next(), 'complete'); assert.equal(s.index, 0);
  assert.equal(s.next(), 'line'); assert.equal(s.index, 1); assert.equal(s.typed, false);
  s.finishTyping();
  assert.equal(s.next(), 'end');
});
test('dialogue : retour en arrière, sans descendre sous la première bulle', () => {
  const s = createScript([{ text: 'a' }, { text: 'b' }]);
  assert.equal(s.back(), false);
  s.next(); s.next();
  assert.equal(s.back(), true); assert.equal(s.index, 0); assert.equal(s.typed, true);
});
test('dialogue : bulles courtes, sans emoji, sans nom de suspect', () => {
  for (const { text } of SANTA_LINES) {
    assert.ok(text.length <= 100, text);
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), text);
    for (const x of SUSPECTS) assert.ok(!text.includes(x.label.split(',')[0]), text);
  }
});
test('dialogue : la dernière bulle appelle les cinq détectives', () => {
  for (const p of PLAYERS) assert.ok(SANTA_LINES.at(-1).text.includes(p.firstName), p.firstName);
});
test('voix : chaque bulle a son fichier, et les bouts de phrase redonnent exactement le texte, dans l’ordre', () => {
  for (const { text, audio, voice } of [...SANTA_LINES, ...POMPON_LINES]) {
    assert.ok(existsSync(audio), audio);
    assert.equal(voice.map((v) => v[2]).filter(Boolean).join(' '), text);
    let end = 0;
    for (const [from, to] of voice) { assert.ok(from >= end && to > from, text); end = to; }
    assert.ok(typedAt(voice, end) >= text.length, text);
  }
});
test('voix : le texte avance avec le son, s’arrête pendant les silences', () => {
  const v = [[1, 2, 'abcd'], [2.2, 2.6, ''], [3, 4, 'efgh']];
  assert.equal(typedAt(v, 0), 0); assert.equal(typedAt(v, 1.5), 2); assert.equal(typedAt(v, 2.8), 5); assert.equal(typedAt(v, 3.5), 7);
  assert.equal(speaksAt(v, 0.5), false); assert.equal(speaksAt(v, 2.4), true); assert.equal(speaksAt(v, 2.8), false);
});
test('aveux de Pompon : bulles courtes, sans emoji', () => {
  for (const { text } of POMPON_LINES) { assert.ok(text.length <= 105, text); assert.ok(!/\p{Extended_Pictographic}/u.test(text), text); }
});
