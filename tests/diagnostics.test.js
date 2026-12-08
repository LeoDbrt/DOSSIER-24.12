import test from 'node:test';
import assert from 'node:assert/strict';
import { runDiagnostics } from '../js/lib/diagnostics.js';

const ok = { storage: { getItem() { return null; }, setItem() {}, removeItem() {} }, width: 1920, height: 1080, canPlayAudio: true };
const result = (env, name) => runDiagnostics(env).find((r) => r.name === name);

test('tout va bien sur une TV 1920×1080', () => assert.ok(runDiagnostics(ok).every((r) => r.ok)));
test('stockage indisponible détecté', () => assert.equal(result({ ...ok, storage: null }, 'stockage').ok, false));
test('stockage qui refuse l’écriture détecté', () => {
  const full = { ...ok.storage, setItem() { throw new Error('quota'); } };
  assert.equal(result({ ...ok, storage: full }, 'stockage').ok, false);
});
test('écran trop petit pour la TV signalé', () => assert.equal(result({ ...ok, width: 1024, height: 600 }, 'écran').ok, false));
test('son impossible signalé', () => assert.equal(result({ ...ok, canPlayAudio: false }, 'son').ok, false));
