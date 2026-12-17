import test from 'node:test';
import assert from 'node:assert/strict';
import { answerSheet } from '../js/lib/answers.js';
import { prepareSimulation } from '../js/lib/simulation.js';
import { createStore } from '../js/lib/storage.js';
import { createGameState } from '../js/lib/state.js';
import { MISSIONS } from '../data/missions.js';
import { AUDIO } from '../data/assets.js';
import { VOICES } from '../data/voices.js';

const sheet = answerSheet();
const chapter = (n) => sheet.find((c) => c.n === n);
const mission = (id) => sheet.flatMap((c) => c.missions).find((x) => x.id === id);

test('feuille de réponses : 6 chapitres, chaque mission une seule fois', () => {
  assert.deepEqual(sheet.map((c) => c.n), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(sheet.flatMap((c) => c.missions.map((x) => x.id)).sort(), MISSIONS.map((x) => x.id).sort());
});
test('réponses du chapitre 1', () => {
  assert.match(mission('ch1-charly').answer, /Traîneau/);
  assert.equal(mission('ch1-lou').answer, 'CLOCHE');
  assert.equal(mission('ch1-terry').answer, 'NEIGE');
  assert.equal(mission('ch1-johan').answer, 'BAGAGE');
  assert.match(mission('ch1-celine').answer, /1, 4, 6/);
  assert.match(chapter(1).tv[0].code, /Étoile, Cloche, Flocon, Sapin, Cadeau/);
});
test('réponses et codes TV du chapitre 2', () => {
  assert.match(mission('ch2-charly').answer, /Cadeau/);
  assert.match(mission('ch2-lou').answer, /8 manches.*417/);
  assert.equal(mission('ch2-terry').answer, '22 h');
  assert.match(mission('ch2-celine').answer, /sauveteur.*22 h.*chiffre 5/);
  assert.match(mission('ch2-johan').answer, /coiffeur.*22 h.*chiffre 8/);
  assert.deepEqual(chapter(2).tv.map((t) => t.code), ['58', '417']);
});
test('code final saisi à la TV pendant le chapitre 4, et tous les chapitres construits', () => {
  assert.equal(chapter(4).tv[0].code, '56431');
  assert.equal(chapter(5).tv.length, 5);
  assert.equal(chapter(6).missions.length, 3);
  assert.equal(chapter(6).tv.length, 5);
  assert.equal(chapter(1).tv.length, 1);
  assert.equal(chapter(3).tv.length, 3);
});
test('pour Charly, les aides indiquent « tuto animé »', () => {
  assert.match(mission('ch1-charly').hints[0], /^Tuto animé/);
  assert.equal(mission('ch1-charly').hints.length, 1);
  assert.match(mission('ch2-charly').hints[0], /^Tuto animé/);
});
test('chaque son attendu a une entrée de texte', () => {
  assert.deepEqual(Object.keys(VOICES).sort(), Object.keys(AUDIO).sort());
  assert.match(VOICES['voice-ch1-charly-intro'], /^Ho ho ho ! Bonjour Charly/);
});
test('simulation : prépare le joueur au bon chapitre sans toucher à la TV', () => {
  const m = new Map();
  const backend = { get length() { return m.size; }, key: (i) => [...m.keys()][i],
    getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const store = createStore(backend);
  store.set('tv.chapter', 4);
  store.set('missionsDone', ['ch2-lou']);
  store.set('quit', true);
  prepareSimulation(store, 'lou', 2);
  const state = createGameState(createStore(backend));
  assert.equal(state.identity().playerId, 'lou');
  assert.deepEqual(state.openedChapters(), [2]);
  assert.equal(state.isMissionDone('ch2-lou'), false);
  assert.equal(state.isMissionDone('role-seen'), true);
  assert.equal(state.hasQuit(), false);
  assert.equal(createStore(backend).get('tv.chapter', null), 4);
});
