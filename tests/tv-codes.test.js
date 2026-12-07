import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptCode, isLocalHost } from '../js/pages/tv.js';
import { pushValue, popValue } from '../js/ui/keypad.js';
import { boardView } from '../js/ui/board.js';

test('registre : les 5 symboles dans n’importe quel ordre', () =>
  assert.equal(acceptCode('registry', ['gift','tree','star','bell','snowflake']).ok, true));
test('registre : un leurre ou un doublon est refusé', () => {
  assert.equal(acceptCode('registry', ['gift','tree','star','bell','moon']).ok, false);
  assert.equal(acceptCode('registry', ['star','star','bell','tree','gift']).ok, false);
  assert.equal(acceptCode('registry', []).ok, false);
});
test('code du chapitre 5 : 56431, saisie tolérante', () => {
  assert.equal(acceptCode('ch5', '5 6 4 3 1').ok, true);
  assert.equal(acceptCode('ch5', ['5','6','4','3','1']).ok, true);
  assert.equal(acceptCode('ch5', '56432').ok, false);
  assert.equal(acceptCode('ch5', '').ok, false);
});
test('preuve : l’heure de la modification', () => {
  assert.equal(acceptCode('proof', { id: 'alibi22h', answer: '22' }).ok, true);
  assert.equal(acceptCode('proof', { id: 'alibi22h', answer: '21' }).ok, false);
  assert.equal(acceptCode('proof', { id: 'inconnue', answer: '22' }).ok, false);
});
test('un stage inconnu est refusé sans exception', () => assert.equal(acceptCode('nimporte', 'x').ok, false));
test('clavier : limite, effacement', () => {
  assert.deepEqual(pushValue(['a','b'], 'c', 2), ['a','b']);
  assert.deepEqual(pushValue(['a'], 'b', 2), ['a','b']);
  assert.deepEqual(popValue(['a','b']), ['a']);
  assert.deepEqual(popValue([]), []);
});
test('tableau d’enquête : rien n’est dévoilé au départ', () => {
  const view = boardView([]);
  for (const section of view) for (const slot of section.slots) {
    assert.equal(slot.found, false, slot.id);
    assert.equal(slot.label, null, slot.id);
  }
});
test('tableau d’enquête : une preuve écarte des suspects', () => {
  const view = boardView(['suspects-open', 'alibi22h']);
  const suspects = view.find((s) => s.id === 'suspects').slots;
  assert.equal(suspects.find((s) => s.id === 'coiffeur').cleared, true);
  assert.equal(suspects.find((s) => s.id === 'sauveteur').cleared, true);
  assert.equal(suspects.find((s) => s.id === 'pompon').cleared, false);
});

test('adresse locale : détectée, l’adresse Wi-Fi ne l’est pas', () => {
  for (const h of ['localhost', '127.0.0.1', '[::1]']) assert.equal(isLocalHost(h), true, h);
  for (const h of ['192.168.1.42', 'leo.github.io']) assert.equal(isLocalHost(h), false, h);
});
