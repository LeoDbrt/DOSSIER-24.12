import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SFX_NAMES, sfxPath, SILENT, createSfx } from '../js/ui/sfx.js';
import { FIRST_STEP, STEP_S, footPhase, TIMELINE } from '../js/ui/intro.js';

test('sons : tous les fichiers existent, et leurs auteurs sont cités', () => {
  for (const n of SFX_NAMES) assert.ok(existsSync(sfxPath(n)), n);
  assert.match(readFileSync('assets/audio/CREDITS.md', 'utf8'), /pixabay/);
});
test('film : un pied touche la neige à chaque pas de la bande-son, pendant que le lutin marche', () => {
  for (let i = 0; i < 14; i++) {
    const t = FIRST_STEP + i * STEP_S;
    assert.ok(Math.abs(Math.sin(footPhase(t))) < 1e-9, t);
    assert.ok(t >= TIMELINE.walk[0] && t <= TIMELINE.walk[1], t);
  }
});
test('sons : sans audio dans le navigateur, le jeu continue en silence', () => {
  assert.equal(createSfx({}, { get: () => false }), SILENT);
  assert.equal(SILENT.play('right'), false); assert.equal(SILENT.track('film'), null);
});
test('styles : chaque accolade ouverte est refermée (sinon tout ce qui suit est ignoré)', () => {
  for (const f of ['css/base.css', 'css/tv.css', 'css/mobile.css', 'css/admin.css']) {
    const css = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); let depth = 0;
    for (const c of css) { if (c === '{') depth += 1; if (c === '}') depth -= 1; assert.ok(depth >= 0 && depth <= 2, f); }
    assert.equal(depth, 0, f);
  }
});
