import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from '../data/missions.js';
import { binaryToText } from '../js/lib/ciphers.js';
import { checkAnswer } from '../js/lib/codes.js';
import { isCorrectOrder } from '../js/lib/ordering.js';
import { isInsideHotspot } from '../js/lib/hotspot.js';
import { MELODY, WRONG_INDEX } from '../js/missions/ch1-johan.js';
import { DECK, isPair } from '../js/missions/ch1-charly.js';
import { LETTER_HOTSPOT } from '../js/missions/ch1-celine.js';

const m = (id) => MISSIONS.find((x) => x.id === id);

test('Terry : le binaire donne bien NEIGE et la réponse est acceptée', () => {
  const t = m('ch1-terry');
  assert.equal(binaryToText(t.bytes), 'NEIGE');
  assert.equal(checkAnswer('Neige', t.answers), true);
  assert.equal(checkAnswer('noel', t.answers), false);
});
test('Lou : la bonne phrase se reconstitue et le désordre ne suffit pas', () => {
  const l = m('ch1-lou');
  assert.equal(isCorrectOrder(l.correct, l.correct), true);
  assert.equal(isCorrectOrder(l.scrambled, l.correct), false);
  assert.equal(l.correct.join(' '), 'la cloche sonne');
});
test('Charly : exactement une paire de cartes identiques, et pas son symbole', () => {
  const ids = DECK;
  const counts = ids.reduce((a, id) => ({ ...a, [id]: (a[id] ?? 0) + 1 }), {});
  assert.deepEqual(Object.values(counts).sort(), [1, 1, 1, 1, 2]);
  assert.equal(ids.includes(m('ch1-charly').symbol), false);
  const pairId = Object.keys(counts).find((k) => counts[k] === 2);
  const [a, b] = ids.flatMap((id, i) => (id === pairId ? [i] : []));
  assert.equal(isPair(ids, a, b), true);
  assert.equal(isPair(ids, a, a), false);
  assert.equal(isPair(ids, 0, ids.findIndex((x) => x !== ids[0])), false);
});
test('Johan : 8 notes, la 5e est la seule hors mélodie', () => {
  const j = m('ch1-johan');
  assert.equal(MELODY.length, j.notes);
  assert.equal(WRONG_INDEX, j.wrongNoteIndex);
  assert.equal(j.answers[0], String(j.wrongNoteIndex));
  assert.equal(MELODY.filter((n) => n.wrong).length, 1);
  assert.equal(MELODY[WRONG_INDEX - 1].wrong, true);
});
test('Céline : la zone se trouve bien dans l’image et vaut la zone de la mission', () => {
  const c = m('ch1-celine');
  assert.deepEqual(LETTER_HOTSPOT, c.hotspot);
  assert.equal(isInsideHotspot({ x: c.hotspot.x, y: c.hotspot.y }, LETTER_HOTSPOT), true);
  assert.equal(isInsideHotspot({ x: 0.1, y: 0.1 }, LETTER_HOTSPOT), false);
});
test('les 5 missions du chapitre 1 ne sont plus des brouillons', () => {
  for (const x of MISSIONS.filter((x) => x.chapter === 1)) assert.notEqual(x.draft, true, x.id);
});
