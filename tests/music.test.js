import test from 'node:test';
import assert from 'node:assert/strict';
import { createMusic, LEVEL, DUCKED } from '../js/ui/music.js';
import { createStore } from '../js/lib/storage.js';

const fake = () => { const log = []; let open = true; return { log, block: (v) => { open = !v; },
  track: (name, o) => { if (!open) return null; log.push(`play ${o.gain}`); return { level: (v) => log.push(`level ${v}`), stop: () => log.push('stop') }; } }; };

test('musique : une seule à la fois, se tait et reprend', () => {
  const s = fake(); const m = createMusic(s, createStore(null));
  m.start(); m.start(); assert.deepEqual(s.log, [`play ${LEVEL}`]);
  m.duck(5); assert.equal(s.log.at(-1), `level ${DUCKED}`);
  m.stop(); assert.equal(s.log.at(-1), 'stop');
  m.duck(); assert.equal(s.log.at(-1), 'stop', 'rien à baisser quand elle est arrêtée');
});
test('musique : coupée à la main, elle le reste d’un écran à l’autre et après un rechargement', () => {
  const store = createStore(null); const s = fake(); const m = createMusic(s, store);
  m.start(); assert.equal(m.toggle(), false); m.start(); assert.equal(s.log.at(-1), 'stop');
  assert.equal(createMusic(s, store).on(), false);
  assert.equal(m.toggle(), true); assert.equal(s.log.at(-1), `play ${LEVEL}`); m.stop();
});
test('musique : démarre dès que le navigateur l’autorise', async () => {
  const s = fake(); s.block(true); const m = createMusic(s, createStore(null), { every: 5 });
  m.start(); assert.deepEqual(s.log, []); s.block(false);
  await new Promise((r) => setTimeout(r, 30)); assert.equal(s.log.length, 1); m.stop();
});
