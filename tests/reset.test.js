import test from 'node:test';
import assert from 'node:assert/strict';
import { consumeReset } from '../js/lib/reset.js';
import { createStore } from '../js/lib/storage.js';

const fakeBackend = () => { const m = new Map(); return {
  get length() { return m.size; }, key: (i) => [...m.keys()][i],
  getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };
const fakeWin = (href) => { const w = { location: { href }, history: { replaceState: (_s, _t, u) => { w.replaced = u; } } }; return w; };

test('?reset=1 efface tout le jeu et nettoie l’adresse', () => {
  const backend = fakeBackend(); const store = createStore(backend);
  store.set('identity', { playerId: 'lou' }); store.set('missionsDone', ['a']); store.set('tv.board', ['x']);
  backend.setItem('autre-site', 'garde');
  const win = fakeWin('https://x.github.io/jeu/detective.html?p=lou&reset=1');
  assert.equal(consumeReset(win, store), true);
  assert.equal(store.get('identity', null), null);
  assert.equal(store.get('tv.board', null), null);
  assert.equal(backend.getItem('autre-site'), 'garde');
  assert.equal(win.replaced, '/jeu/detective.html?p=lou');
});
test('sans paramètre, rien n’est effacé', () => {
  const store = createStore(fakeBackend()); store.set('identity', { playerId: 'lou' });
  assert.equal(consumeReset(fakeWin('https://x.github.io/jeu/detective.html?p=lou'), store), false);
  assert.deepEqual(store.get('identity', null), { playerId: 'lou' });
});
test('reset=0 ou autre valeur : ignoré', () => {
  const store = createStore(fakeBackend()); store.set('identity', 1);
  assert.equal(consumeReset(fakeWin('https://x/?reset=0'), store), false);
});
