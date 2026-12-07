import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlayerLink, buildChapterLink, buildFinalLink, parseLink } from '../js/lib/links.js';
const B = 'https://x.github.io/grand-jeu-noel';
test('construction', () => {
  assert.equal(buildPlayerLink(B, 'lou'), `${B}/detective.html?p=lou`);
  assert.equal(buildChapterLink(B + '/', 3), `${B}/detective.html?c=3`);
  assert.equal(buildFinalLink(B), `${B}/detective.html?f=cave`);
});
test('analyse et valeurs invalides', () => {
  assert.deepEqual(parseLink(`${B}/detective.html?p=lou`), { playerId: 'lou' });
  assert.deepEqual(parseLink(`${B}/detective.html?c=3`), { chapter: 3 });
  assert.deepEqual(parseLink(`${B}/detective.html?f=cave`), { final: true });
  assert.deepEqual(parseLink(`${B}/detective.html?c=9`), {});
  assert.deepEqual(parseLink(`${B}/detective.html?p=bob&c=abc`), {});
});
