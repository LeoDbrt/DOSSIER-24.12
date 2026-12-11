import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/lib/storage.js';
import { createCaveLock } from '../js/lib/cave-lock.js';
import { CAVE_CODE } from '../data/config.js';

const fresh = () => createStore(null);

test('la porte du sous-sol est fermée par défaut : le QR seul n’ouvre rien', () => {
  assert.equal(createCaveLock(fresh(), CAVE_CODE).isOpen(), false);
});
test('un mauvais code ou un code vide laisse la porte fermée', () => {
  const lock = createCaveLock(fresh(), CAVE_CODE);
  assert.equal(lock.tryOpen('0000'), false);
  assert.equal(lock.tryOpen(''), false);
  assert.equal(lock.isOpen(), false);
});
test('le bon code ouvre (espaces tolérés) et reste ouvert sur cet appareil après rechargement', () => {
  const store = fresh();
  assert.equal(createCaveLock(store, CAVE_CODE).tryOpen(` ${CAVE_CODE.slice(0, 2)} ${CAVE_CODE.slice(2)} `), true);
  assert.equal(createCaveLock(store, CAVE_CODE).isOpen(), true);
});
test('CAVE_CODE est un code à 4 chiffres différent du code pour quitter', async () => {
  const { EXIT_CODE } = await import('../data/config.js');
  assert.match(CAVE_CODE, /^\d{4}$/);
  assert.notEqual(CAVE_CODE, EXIT_CODE);
});
