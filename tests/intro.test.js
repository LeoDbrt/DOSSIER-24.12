import test from 'node:test';
import assert from 'node:assert/strict';
import { INTRO_DURATION, TIMELINE, GIFTS, introWanted, ease, keyframes, lin } from '../js/ui/intro.js';

test('l’intro dure 30 s au plus', () => {
  assert.ok(INTRO_DURATION > 0 && INTRO_DURATION <= 30);
});
test('les scènes s’enchaînent dans l’ordre et tiennent dans la durée', () => {
  const order = ['house', 'room', 'snow', 'title'];
  for (let i = 0; i < order.length; i++) {
    const [a, b] = TIMELINE[order[i]];
    assert.ok(a < b, order[i]);
    assert.ok(b <= INTRO_DURATION, order[i]);
    if (i > 0) assert.ok(a >= TIMELINE[order[i - 1]][0], `${order[i]} commence après ${order[i - 1]}`);
  }
});
test('les 7 cadeaux disparaissent pendant la scène du salon', () => {
  assert.equal(GIFTS.length, 7);
  for (let i = 0; i < 7; i++) {
    const t = TIMELINE.vanish(i);
    assert.ok(t > TIMELINE.room[0] && t < TIMELINE.room[1], `cadeau ${i}`);
  }
});
test('la lumière ne change pas plus de 3 fois par seconde (épilepsie)', () => {
  const pts = TIMELINE.dark;
  for (let i = 1; i < pts.length; i++) assert.ok(pts[i][0] - pts[i - 1][0] >= 1 / 3 - 1e-9, `écart ${i}`);
});
test('courbes : bornées entre 0 et 1, clés respectées', () => {
  assert.equal(ease(-1), 0); assert.equal(ease(2), 1); assert.equal(lin(5, 0, 10), 0.5);
  assert.equal(keyframes(9.0, TIMELINE.dark), 0.5);
});
test('introWanted : première fois oui, déjà vue non, ?intro=1 force, mouvement réduit = non sauf si forcée', () => {
  assert.equal(introWanted({ seen: false, forced: false, reducedMotion: false }), true);
  assert.equal(introWanted({ seen: true, forced: false, reducedMotion: false }), false);
  assert.equal(introWanted({ seen: true, forced: true, reducedMotion: false }), true);
  assert.equal(introWanted({ seen: false, forced: false, reducedMotion: true }), false);
  assert.equal(introWanted({ seen: true, forced: true, reducedMotion: true }), true);
});
