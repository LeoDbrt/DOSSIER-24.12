import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAnswer, normalizeDigits, checkAnswer, verifyExitCode } from '../js/lib/codes.js';
import { unlockedHintLevel } from '../js/lib/hints.js';

test('tolère majuscules, accents, espaces', () => {
  assert.equal(normalizeAnswer('  Neige! '), 'neige');
  assert.equal(normalizeAnswer('Étoile'), 'etoile');
  assert.equal(checkAnswer('LA CLOCHE  sonne', ['laclochesonne']), true);
});
test('une mauvaise réponse renvoie simplement false', () => assert.equal(checkAnswer('', ['neige']), false));
test('chiffres tolérants', () => {
  assert.equal(normalizeDigits('5 6-4 3 1'), '56431');
  assert.equal(normalizeDigits('5643l'), '56431');
  assert.equal(normalizeDigits('O12'), '012');
});
test('code de sortie', () => {
  assert.equal(verifyExitCode(' 2412 ', '2412'), true);
  assert.equal(verifyExitCode('0000', '2412'), false);
});
test('aides : un niveau toutes les deux minutes', () => {
  assert.equal(unlockedHintLevel(0, 119999), 0);
  assert.equal(unlockedHintLevel(0, 120000), 1);
  assert.equal(unlockedHintLevel(0, 240000), 2);
  assert.equal(unlockedHintLevel(0, 360000), 3);
  assert.equal(unlockedHintLevel(0, 3600000), 3);
});
