import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS } from '../data/players.js';
import { CHAPTERS } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { img } from '../data/assets.js';

test('chapitres et horaires conformes à la spec', () => {
  assert.deepEqual(CHAPTERS.map(c => [c.startMin, c.endMin]), [[0,5],[5,13],[13,23],[23,33],[33,41],[41,55]]);
});
test('chapitre 1 : une mission par joueur, chacune donne un symbole', () => {
  const m = MISSIONS.filter(x => x.chapter === 1);
  assert.deepEqual(m.map(x => x.player).sort(), PLAYERS.map(p => p.id).sort());
  assert.ok(m.every(x => typeof x.symbol === 'string'));
});
test('chapitre 4 : cinq chiffres qui forment 56431', () => {
  const digits = ['charly','lou','terry','celine','johan']
    .map(p => MISSIONS.find(x => x.chapter === 4 && x.digitFor === p).digit);
  assert.equal(digits.join(''), '56431');
});
test('chaque mission a 3 aides, et celles de Charly sont vocales', () => {
  for (const x of MISSIONS.filter(m => m.player !== 'charly')) assert.equal(x.hints.length, 3, x.id);
  for (const x of MISSIONS.filter(m => m.player === 'charly')) assert.deepEqual(x.hints, [{ tuto: true }], x.id);
});
test('un identifiant d’image inconnu est une erreur', () => assert.throws(() => img('nimporte-quoi')));
