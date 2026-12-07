import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/lib/storage.js';
import { createGameState } from '../js/lib/state.js';

test('le stockage retombe en mémoire quand le navigateur refuse', () => {
  const broken = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } };
  const s = createStore(broken);
  assert.equal(s.set('a', 1), false);
  assert.equal(s.get('a', 0), 1);
});
test('un chapitre ouvert dans le désordre ne casse rien', () => {
  const g = createGameState(createStore(null));
  g.openChapter(3); g.openChapter(2);
  assert.deepEqual(g.openedChapters(), [2, 3]);
  assert.equal(g.currentChapter(), 3);
});
test('completeMission est idempotent', () => {
  const g = createGameState(createStore(null));
  g.completeMission('ch1-lou'); g.completeMission('ch1-lou');
  assert.equal(g.isMissionDone('ch1-lou'), true);
});
test('reset efface identité et progression', () => {
  const g = createGameState(createStore(null));
  g.setIdentity({ playerId: 'lou', detectiveName: 'Agent Flocon', avatarId: 'renne' });
  g.openChapter(2); g.reset();
  assert.equal(g.identity(), null);
  assert.deepEqual(g.openedChapters(), []);
});
test('l’état retient le départ du jeu (bouton quitter)', () => {
  const g = createGameState(createStore(null));
  assert.equal(g.hasQuit(), false); g.setQuit(true); assert.equal(g.hasQuit(), true);
  g.reset(); assert.equal(g.hasQuit(), false);
});
