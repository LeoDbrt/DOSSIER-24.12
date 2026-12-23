import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SFX_NAMES, sfxPath, SILENT, createSfx } from '../js/ui/sfx.js';
import { INTRO_CUES, INTRO_DURATION, TIMELINE, windAt } from '../js/ui/intro.js';

test('bruitages : tous les fichiers existent', () => {
  for (const n of SFX_NAMES) assert.ok(existsSync(sfxPath(n)), n);
});
test('film : chaque son est connu, tombe pendant le film, et un souffle accompagne chacun des 7 cadeaux', () => {
  for (const c of INTRO_CUES) { assert.ok(SFX_NAMES.includes(c.name), c.name); assert.ok(c.t > 0 && c.t < INTRO_DURATION && c.gain > 0, `${c.name} ${c.t}`); }
  assert.deepEqual(INTRO_CUES.filter((c) => c.name === 'poof').map((c) => c.t), [0, 1, 2, 3, 4, 5, 6].map(TIMELINE.vanish));
  for (const c of INTRO_CUES.filter((x) => x.name === 'step')) assert.ok(c.t >= TIMELINE.walk[0] && c.t <= TIMELINE.walk[1], c.t);
});
test('film : le vent est plus fort dehors que dedans, et se tait pour le titre', () => {
  assert.ok(windAt(3) > windAt(10) && windAt(19) > windAt(10)); assert.equal(windAt(27), 0);
});
test('bruitages : sans audio dans le navigateur, le jeu continue en silence', () => {
  assert.equal(createSfx({}, { get: () => false }), SILENT);
  assert.equal(SILENT.play('key'), false); SILENT.loop('wind').level(1); SILENT.loop('wind').stop();
});
