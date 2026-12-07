import test from 'node:test';
import assert from 'node:assert/strict';
import { binaryToText, caesarShift, findCaesarShift } from '../js/lib/ciphers.js';
import { isCorrectOrder } from '../js/lib/ordering.js';
import { isInsideHotspot } from '../js/lib/hotspot.js';
import { createSequence, checkTaps, playbackIntervalMs } from '../js/lib/simon.js';
import { solveGrid } from '../js/lib/grid-puzzle.js';
import { remainingSuspects } from '../js/lib/suspects.js';
import { isSymbolSet } from '../js/lib/symbols.js';
import { createTapGuard } from '../js/lib/tapguard.js';

test('Terry, chapitre 1 : binaire vers texte', () => {
  assert.equal(binaryToText('01001110 01000101 01001001 01000111 01000101'), 'NEIGE');
  assert.equal(binaryToText('01000001'), 'A');
  assert.throws(() => binaryToText('0100'), /bad binary/);
});
test('Terry, chapitre 4 : César de décalage 7', () => {
  assert.equal(caesarShift('NOEL', 7), 'UVLS');
  assert.equal(caesarShift('CHAT', 3), 'FKDW');
  assert.equal(caesarShift('XBHAYL', -7), 'QUATRE');
  assert.equal(findCaesarShift('UVLS', 'NOEL'), 7);
});
test('ordre et zone', () => {
  assert.equal(isCorrectOrder(['a','b'], ['a','b']), true);
  assert.equal(isCorrectOrder(['b','a'], ['a','b']), false);
  assert.equal(isInsideHotspot({ x: .5, y: .5 }, { x: .5, y: .5, r: .1 }), true);
  assert.equal(isInsideHotspot({ x: .7, y: .5 }, { x: .5, y: .5, r: .1 }), false);
});
test('Simon de Lou : 4 pastilles, 3 manches, ralentit après 2 erreurs', () => {
  assert.equal(createSequence(1, () => 0).length, 3);
  assert.equal(createSequence(3, () => 0).length, 5);
  assert.ok(createSequence(2, () => 0.99).every(n => n === 3));
  assert.equal(checkTaps([0,1,2], []), 'partial');
  assert.equal(checkTaps([0,1,2], [0,1]), 'partial');
  assert.equal(checkTaps([0,1,2], [0,2]), 'wrong');
  assert.equal(checkTaps([0,1,2], [0,1,2]), 'complete');
  assert.equal(playbackIntervalMs(1), 700);
  assert.equal(playbackIntervalMs(2), 1000);
});
test('grille de déduction : exemple de l’aide-mémoire', () => {
  const sol = solveGrid(['Alice','Bob','Chloé'], ['thé','café','chocolat'], [
    { kind: 'notAny', row: 'Alice', cols: ['thé','café'] },
    { kind: 'not', row: 'Bob', col: 'thé' }]);
  assert.deepEqual(sol, [{ Alice: 'chocolat', Bob: 'café', Chloé: 'thé' }]);
});
test('grille de Céline : une seule solution avec 5 indices', () => {
  const rows = ['Comète','Éclair','Flocon','Givre'], cols = ['masque','brushing','massage','vernis'];
  const clues = [
    { kind: 'notAny', row: 'Comète', cols: ['masque','brushing'] },
    { kind: 'notAny', row: 'Flocon', cols: ['massage','brushing'] },
    { kind: 'not', row: 'Éclair', col: 'vernis' },
    { kind: 'not', row: 'Givre', col: 'masque' },
    { kind: 'not', row: 'Flocon', col: 'masque' }];
  assert.deepEqual(solveGrid(rows, cols, clues), [{ Comète: 'massage', Éclair: 'masque', Flocon: 'vernis', Givre: 'brushing' }]);
});
test('l’histoire est résoluble : il ne reste que Pompon', () => {
  const all = ['sauveteur','popstar','technicien','coiffeur','pompon'];
  const ev = [{ id: 'alibi22h', clears: ['sauveteur','coiffeur'] }, { id: 'studio', clears: ['popstar'] },
              { id: 'empreintes', clears: ['technicien'] }, { id: 'melodie', clears: [] }];
  assert.deepEqual(remainingSuspects(all, ev), ['pompon']);
});
test('symboles saisis dans n’importe quel ordre, sans doublon', () => {
  const exp = ['star','bell','snowflake','tree','gift'];
  assert.equal(isSymbolSet(['gift','tree','star','bell','snowflake'], exp), true);
  assert.equal(isSymbolSet(['star','star','bell','tree','gift'], exp), false);
});
test('anti-appuis rapides', () => {
  let t = 0; const ok = createTapGuard(400, () => t);
  assert.equal(ok(), true); t = 100; assert.equal(ok(), false); t = 500; assert.equal(ok(), true);
});

import { toContentPoint } from '../js/lib/hotspot.js';
test('toContentPoint : sans marge, le clic est simplement normalisé', () => {
  const p = toContentPoint({ x: 150, y: 75 }, { left: 0, top: 0, width: 300, height: 150 }, 2);
  assert.deepEqual(p, { x: 0.5, y: 0.5 });
});
test('toContentPoint : cadre plus large que le dessin, marges latérales ignorées', () => {
  const box = { left: 100, top: 0, width: 600, height: 150 };           // dessin 4/3 -> 200 de large, centré
  assert.deepEqual(toContentPoint({ x: 400, y: 75 }, box, 4 / 3), { x: 0.5, y: 0.5 });
  assert.ok(toContentPoint({ x: 120, y: 75 }, box, 4 / 3).x < 0);        // dans la marge gauche
});
test('toContentPoint : cadre plus haut que le dessin, marges verticales ignorées', () => {
  const box = { left: 0, top: 0, width: 200, height: 400 };             // dessin 2/1 -> 100 de haut, centré
  assert.deepEqual(toContentPoint({ x: 100, y: 200 }, box, 2), { x: 0.5, y: 0.5 });
});
