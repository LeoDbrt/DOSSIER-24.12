import test from 'node:test';
import assert from 'node:assert/strict';
test('le harnais de tests tourne', () => assert.equal(1 + 1, 2));

test('detective.js : aucun append(null) (affiche « null » à l’écran)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/pages/detective.js', import.meta.url), 'utf8');
  assert.equal(/\bnull,\s*\n?\s*content\)/.test(src), false);
});
