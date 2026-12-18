import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { CODE_ORDER } from '../data/config.js';
import { CODE_WORD, CAESAR_EXAMPLE, GRID, SOIN_DIGIT, MELODY_PARTS, EXTRACTS, EXTRACT_ORDER, ASSISTANT, MAZES } from '../data/ch4.js';
import { IMAGES, IMAGES_PORTRAIT, AUDIO } from '../data/assets.js';
import { VOICES } from '../data/voices.js';
import { MATERIAL } from '../data/material.js';
import { caesarShift, findCaesarShift } from '../js/lib/ciphers.js';
import { solveGrid } from '../js/lib/grid-puzzle.js';
import { NOTES } from '../data/notes.js';
import { createMazeGame, solveMaze } from '../js/lib/maze.js';
import { acceptCode } from '../js/pages/tv.js';
import { answerSheet } from '../js/lib/answers.js';
import { checkAnswer } from '../js/lib/codes.js';

const m = (id) => MISSIONS.find((x) => x.id === id);
const ch4 = MISSIONS.filter((x) => x.chapter === 4);

test('chapitre 4 : une mission par joueur plus la mission de remplacement de Terry, aucune en brouillon', () => {
  assert.deepEqual(ch4.map((x) => x.id).sort(), ['ch4-assistant', 'ch4-celine', 'ch4-johan', 'ch4-lou', 'ch4-terry', 'ch4-terry-assistant']);
  assert.ok(ch4.every((x) => !x.draft));
  assert.ok(ch4.every((x) => x.hints.length === (x.player === 'charly' ? 1 : 3)));
  for (const x of ch4) assert.ok(existsSync(`js/missions/${x.id}.js`), x.id);
});
test('chapitre 4 : les cinq chiffres forment le code final 56431 que la TV accepte', () => {
  const digits = CODE_ORDER.map((p) => ch4.find((x) => x.digitFor === p).digit);
  assert.equal(digits.join(''), '56431');
  assert.equal(acceptCode('ch5', ['5', '6', '4', '3', '1']).ok, true);
  assert.equal(m('ch4-terry-assistant').digit, 5);
  assert.equal(m('ch4-terry-assistant').digitFor, 'charly');
});
test('dossiers : Terry, Céline et Johan ont besoin du mot-code de Lou ; Lou et Charly non', () => {
  for (const id of ['ch4-terry', 'ch4-celine', 'ch4-johan']) assert.equal(m(id).unlockWord, CODE_WORD, id);
  assert.equal(m('ch4-lou').unlockWord, undefined);
  assert.equal(m('ch4-assistant').unlockWord, undefined);
  assert.equal(m('ch4-terry-assistant').substituteFor, 'charly');
  assert.match(m('ch4-lou').rewardText, new RegExp(CODE_WORD));
});
test('Terry : le message, le mot connu et l’exemple de l’aide-mémoire sont cohérents avec le décalage', () => {
  const t = m('ch4-terry');
  assert.equal(caesarShift('QUATRE', t.shift), t.cipher);
  assert.equal(caesarShift(t.knownPlain, t.shift), t.knownCipher);
  assert.equal(findCaesarShift(t.knownCipher, t.knownPlain), t.shift);
  assert.equal(caesarShift(CAESAR_EXAMPLE.plain, CAESAR_EXAMPLE.shift), CAESAR_EXAMPLE.cipher);
  assert.notEqual(CAESAR_EXAMPLE.shift, t.shift);
  assert.equal(checkAnswer('Quatre', t.answers), true);
  assert.equal(checkAnswer('4', t.answers), true);
});
test('Céline : solution unique, les 5 indices sont tous nécessaires, aucun ne donne une réponse directe', () => {
  assert.equal(GRID.clues.length, 5);
  const solutions = solveGrid(GRID.rows, GRID.cols, GRID.clues);
  assert.equal(solutions.length, 1);
  assert.deepEqual(GRID.solution, solutions[0]);
  GRID.clues.forEach((_, i) => {
    assert.ok(solveGrid(GRID.rows, GRID.cols, GRID.clues.filter((__, j) => j !== i)).length > 1, `l'indice ${i + 1} est superflu`);
  });
  assert.ok(GRID.clues.every((c) => typeof c.text === 'string' && c.text.length > 10));
  // Sans croiser les indices, aucun renne n'a un seul soin possible : il faut raisonner.
  const possible = (row) => GRID.cols.filter((col) => GRID.clues.filter((c) => c.row === row).every((c) =>
    c.kind === 'not' ? c.col !== col : c.kind === 'notAny' ? !c.cols.includes(col) : c.kind === 'either' ? c.cols.includes(col) : true));
  for (const row of GRID.rows) assert.ok(possible(row).length >= 2, `${row} se lit directement`);
  assert.ok(new Set(GRID.clues.map((c) => c.kind)).size >= 3);
});
test('Céline : son chiffre est celui du soin du premier renne (masque 1, brushing 2, massage 3, vernis 4)', () => {
  assert.deepEqual(SOIN_DIGIT, { masque: 1, brushing: 2, massage: 3, vernis: 4 });
  assert.equal(SOIN_DIGIT[GRID.solution[GRID.rows[0]]], m('ch4-celine').digit);
});
test('Johan : 4 extraits de la même mélodie, présentés dans le désordre, avec un seul ordre juste', () => {
  assert.equal(MELODY_PARTS.length, 4);
  const all = MELODY_PARTS.flatMap((p) => p.notes);
  assert.ok(all.every((n) => NOTES[n]));
  assert.equal(EXTRACTS.length, 4);
  assert.deepEqual(EXTRACT_ORDER.map((id) => EXTRACTS.find((x) => x.id === id).notes.join('')), MELODY_PARTS.map((p) => p.notes.join('')));
  assert.notDeepEqual(EXTRACTS.map((x) => x.id), EXTRACT_ORDER, 'les extraits ne doivent pas être déjà dans l’ordre');
  assert.equal(new Set(MELODY_PARTS.map((p) => p.notes.join(''))).size, 4, 'deux extraits identiques rendraient l’ordre ambigu');
});
test('Lou : trois labyrinthes de plus en plus grands, tous solubles, bordés de murs', () => {
  assert.equal(MAZES.length, 3);
  const lengths = MAZES.map((maze) => solveMaze(maze));
  assert.ok(lengths.every((n) => Number.isInteger(n) && n > 0), 'un labyrinthe est insoluble');
  assert.ok(lengths[0] < lengths[1] && lengths[1] < lengths[2], `longueurs ${lengths}`);
  assert.ok(lengths[0] >= 8, 'le premier labyrinthe est trop court');
  assert.ok(MAZES[0].length < MAZES[2].length);
  for (const maze of MAZES) {
    const width = maze[0].length;
    assert.ok(maze.every((row) => row.length === width), 'lignes de longueurs différentes');
    assert.ok(maze[0].replace(/#/g, '') === '' && maze[maze.length - 1].replace(/#/g, '') === '', 'bord haut/bas ouvert');
    assert.ok(maze.every((row) => row[0] === '#' && row[width - 1] === '#'), 'bord gauche/droit ouvert');
    assert.equal(maze.join('').split('S').length - 1, 1);
    assert.equal(maze.join('').split('E').length - 1, 1);
  }
});
test('Lou : le lutin avance d’une case, bute sur un mur sans bouger, gagne sur la sortie', () => {
  const game = createMazeGame(['#####', '#S.E#', '#####']);
  assert.deepEqual(game.pos(), { x: 1, y: 1 });
  assert.equal(game.move('up'), 'wall');
  assert.equal(game.move('left'), 'wall');
  assert.deepEqual(game.pos(), { x: 1, y: 1 });
  assert.equal(game.move('right'), 'moved');
  assert.equal(game.move('right'), 'won');
  assert.equal(game.won(), true);
  assert.equal(game.move('left'), 'won', 'plus aucun mouvement une fois arrivé');
  game.restart();
  assert.deepEqual(game.pos(), { x: 1, y: 1 });
  assert.equal(game.won(), false);
  assert.equal(game.steps(), 0);
});
test('Charly : trois étoiles cachées parmi les images, tuto animé pour Charly, texte pour Terry', () => {
  assert.equal(ASSISTANT.grid.filter((s) => s === ASSISTANT.target).length, ASSISTANT.count);
  assert.ok(ASSISTANT.grid.every((s) => IMAGES[`symbol-${s}`]));
  assert.deepEqual(m('ch4-assistant').hints, [{ tuto: true }]);
  assert.ok(m('ch4-terry-assistant').hints.every((h) => typeof h.text === 'string'));
  assert.ok(AUDIO['voice-ch4-charly-intro'] && VOICES['voice-ch4-charly-intro']);
});
test('Lou : l’image de la cachette de son cadeau existe', () => {
  assert.equal(m('ch4-lou').giftImage, 'scene-hideout-lou');
  assert.match(m('ch4-lou').giftText, /à l’étage/);
  assert.doesNotMatch(m('ch4-lou').giftText, /chambre|salle de bain|salon/);
  assert.ok(existsSync(IMAGES_PORTRAIT['scene-hideout-lou']));
  assert.doesNotMatch(m('ch4-lou').giftText + MATERIAL.find((x) => x.id === 'lou-gift').detail, /grenier/);
  assert.ok(IMAGES['scene-hideout-lou']);
  assert.ok(existsSync(IMAGES['scene-hideout-lou']));
  assert.ok(MATERIAL.some((x) => /Lou/.test(x.name + x.detail) && /cadeau|cachette/i.test(x.name + x.detail)));
});
test('feuille de réponses du chapitre 4 : plus rien « en préparation »', () => {
  const c4 = answerSheet().find((c) => c.n === 4);
  assert.equal(c4.missions.length, 6);
  for (const x of c4.missions) { assert.notEqual(x.answer, 'En préparation', x.id); assert.ok(x.answer.length > 3, x.id); }
  assert.match(c4.missions.find((x) => x.id === 'ch4-lou').answer, new RegExp(CODE_WORD));
});

test('vocabulaire : « salon de beauté » (et pas « salon de soins ») dans les textes de Céline', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync('js/missions/ch4-celine.js', 'utf8');
  assert.match(src, /salon de beauté/);
  assert.doesNotMatch(src, /salon de soins/);
});
test('la TV : le code des archives se saisit pendant le chapitre 4 et ouvre le chapitre 5', async () => {
  const { readFileSync } = await import('node:fs');
  const tv = readFileSync('js/pages/tv.js', 'utf8');
  assert.match(tv, /chapter === 4/);
  assert.doesNotMatch(tv, /chapter === 5\) \{\s*panel\.append/);
  assert.match(tv, /hasEntry = \[1, 2, 3, 4, 5, 6\]/);
});
