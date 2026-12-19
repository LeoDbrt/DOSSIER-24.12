import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/lib/storage.js';
import { createGameState } from '../js/lib/state.js';
import { parseLink, buildSubstituteLink } from '../js/lib/links.js';
import { resolveScan } from '../js/lib/scan.js';
import { addAfterMiss, pushValue } from '../js/ui/keypad.js';
import { CHAPTERS } from '../data/chapters.js';
import { ACCUSATION } from '../data/ch6.js';
import { CASE_CLOSED } from '../data/ch6.js';

test('brouillon : sauvegardé par mission et par champ, effacé à la réussite', () => {
  const g = createGameState(createStore(null));
  assert.deepEqual(g.draft('ch3-terry', 'order', []), []);
  g.saveDraft('ch3-terry', 'order', ['a', 'b']);
  g.saveDraft('ch3-terry', 'inputs', ['x']);
  assert.deepEqual(g.draft('ch3-terry', 'order'), ['a', 'b']);
  assert.deepEqual(g.draft('ch3-terry', 'inputs'), ['x']);
  assert.deepEqual(g.draft('ch3-celine', 'order', []), [], 'un autre brouillon n’est pas touché');
  g.completeMission('ch3-terry');
  assert.deepEqual(g.draft('ch3-terry', 'order', []), []);
});
test('brouillon : la remise à zéro de l’appareil l’efface aussi', () => {
  const g = createGameState(createStore(null));
  g.saveDraft('x', 'f', 1); g.reset();
  assert.equal(g.draft('x', 'f', 'rien'), 'rien');
});
test('mission de remplacement : cachée tant que le QR de l’organisateur n’a pas été scanné', () => {
  const g = createGameState(createStore(null));
  assert.equal(g.isSubstituteRevealed('charly'), false);
  g.revealSubstitute('charly'); g.revealSubstitute('charly');
  assert.equal(g.isSubstituteRevealed('charly'), true);
});
test('lien « joueur parti » : lu, suivi par le scanner, jamais pour un joueur inconnu', () => {
  const url = buildSubstituteLink('https://x.test/jeu/', 'charly');
  assert.deepEqual(parseLink(url), { substitute: 'charly' });
  assert.deepEqual(parseLink('https://x.test/jeu/detective.html?s=nobody'), {});
  assert.equal(resolveScan(url, 'https://x.test/jeu/detective.html').ok, true);
});
test('clavier TV : après un code refusé, la saisie suivante repart de zéro', () => {
  assert.deepEqual(addAfterMiss(['1', '1', '1'], '9', 3, false, true), ['9']);
  assert.deepEqual(addAfterMiss(['1', '1'], '9', 3, false, false), ['1', '1', '9']);
  assert.deepEqual(pushValue(['1', '1', '1'], '9', 3), ['1', '1', '1']);
});
test('chapitres : chacun a une accroche lisible, sans emoji', () => {
  for (const c of CHAPTERS) { assert.ok(c.hook.length > 20, c.n); assert.ok(!/\p{Extended_Pictographic}/u.test(c.hook), c.n); }
});
test('accusation : le texte ne désigne pas le coupable à la place des joueurs', () => {
  assert.ok(!ACCUSATION.wrong.technicien.includes('preuves de Pompon'));
  assert.ok(CASE_CLOSED.lines.length > 0);
});
