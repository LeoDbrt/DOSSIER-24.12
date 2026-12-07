import test from 'node:test';
import assert from 'node:assert/strict';
import { fitStage, STAGE_W, STAGE_H } from '../js/lib/stage.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('16/9 exact : échelle 1, aucune bande', () => {
  const r = fitStage(1920, 1080); close(r.scale, 1); close(r.left, 0); close(r.top, 0);
});
test('petit écran 16/9 : réduit, toujours centré', () => {
  const r = fitStage(1280, 720); close(r.scale, 2 / 3); close(r.left, 0); close(r.top, 0);
});
test('écran plus carré (4/3) : limité par la largeur, bandes en haut et en bas', () => {
  const r = fitStage(1024, 768);
  close(r.scale, 1024 / 1920); assert.ok(r.top > 0); close(r.left, 0);
});
test('écran très large : limité par la hauteur, bandes sur les côtés', () => {
  const r = fitStage(2560, 1080); close(r.scale, 1); close(r.left, 320);
});
test('la scène mise à l’échelle ne dépasse jamais la fenêtre', () => {
  for (const [w, h] of [[1366, 768], [1440, 900], [3840, 2160], [800, 600], [1280, 1024], [500, 900]]) {
    const r = fitStage(w, h);
    assert.ok(STAGE_W * r.scale <= w + 1e-6 && STAGE_H * r.scale <= h + 1e-6, `${w}x${h}`);
    assert.ok(r.left >= -1e-6 && r.top >= -1e-6, `${w}x${h}`);
  }
});
