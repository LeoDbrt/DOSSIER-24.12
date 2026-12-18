import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from '../data/missions.js';
import { GLYPHS } from '../data/glyphs.js';
import { NOTES } from '../data/notes.js';
import { binaryToText } from '../js/lib/ciphers.js';
import { checkAnswer } from '../js/lib/codes.js';
import { isSymbolSet } from '../js/lib/symbols.js';
import { decodeGlyphs } from '../js/lib/glyphs.js';
import { noteWord } from '../js/lib/notes.js';
import { DECK, isPair } from '../js/missions/ch1-charly.js';

const m = (id) => MISSIONS.find((x) => x.id === id);

test('Terry : le binaire donne bien NEIGE et la réponse est acceptée', () => {
  const t = m('ch1-terry');
  assert.equal(binaryToText(t.bytes), 'NEIGE');
  assert.equal(checkAnswer('Neige', t.answers), true);
  assert.equal(checkAnswer('noel', t.answers), false);
});

test('Lou : le message décodé de droite à gauche donne CLOCHE, pas en lecture directe', () => {
  const l = m('ch1-lou');
  assert.equal(decodeGlyphs(l.message, l.key, { reversed: true }), 'CLOCHE');
  assert.equal(decodeGlyphs(l.message, l.key, { reversed: false }), 'EHCOLC');
  assert.equal(checkAnswer('Cloche', l.answers), true);
  assert.equal(checkAnswer('EHCOLC', l.answers), false);
});
test('Lou : la clé a des pictogrammes tous différents (par la forme, pas seulement la couleur) et des leurres', () => {
  const l = m('ch1-lou');
  const ids = Object.keys(l.key);
  assert.equal(new Set(ids.map((id) => GLYPHS.find((g) => g.id === id).shape)).size, ids.length);
  assert.equal(new Set(Object.values(l.key)).size, ids.length);          // une lettre par signe
  assert.ok(ids.length - new Set(l.message).size >= 3, 'au moins 3 signes inutiles dans la clé');
  assert.ok(l.message.every((g) => ids.includes(g)));
});
test('Céline : exactement 3 erreurs, chacune contredit une ligne de la fiche', () => {
  const c = m('ch1-celine');
  const wrong = c.letter.filter((x) => x.wrong);
  assert.equal(wrong.length, 3);
  for (const x of wrong) assert.ok(Number.isInteger(x.contradicts) && c.sheet[x.contradicts], x.id);
  assert.equal(new Set(wrong.map((x) => x.contradicts)).size, 3, 'trois lignes de fiche différentes');
  assert.equal(c.letter.length, 10);
});
test('Céline : la bonne sélection est acceptée, une sélection partielle ou fausse non', () => {
  const c = m('ch1-celine');
  const good = c.letter.filter((x) => x.wrong).map((x) => x.id);
  assert.equal(isSymbolSet(good, good), true);
  assert.equal(isSymbolSet(good.slice(0, 2), good), false);
  assert.equal(isSymbolSet([...good.slice(0, 2), c.letter.find((x) => !x.wrong).id], good), false);
});
test('Céline : la fiche dit neuf rennes ; la phrase fausse en compte sept (2 rangées de 3 + Rudolph), la phrase piège neuf (2 rangées de 4 + Rudolph)', () => {
  const c = m('ch1-celine');
  assert.ok(c.sheet.some((l) => /neuf rennes/.test(l)));
  assert.ok(c.letter.some((x) => x.wrong && /deux rangées de trois rennes/.test(x.text) && /Rudolph/.test(x.text)));
  assert.ok(c.letter.some((x) => x.trap && /deux rangées de quatre rennes/.test(x.text) && /Rudolph/.test(x.text)));
});
test('Céline : les erreurs demandent une déduction (aucun mot de la fiche, aucun chiffre total), 4 pièges justes, 10 phrases', () => {
  const c = m('ch1-celine');
  const lieu = c.letter.find((x) => x.wrong && x.contradicts === 0);
  assert.ok(!/Pôle|Nord|Sud|Antarctique|banquise/.test(lieu.text));
  assert.ok(/manchots/.test(lieu.text));
  const rennes = c.letter.find((x) => x.wrong && x.contradicts === 1);
  assert.ok(!/neuf|huit|sept|\d/.test(rennes.text), 'le total doit se calculer');
  const heure = c.letter.find((x) => x.wrong && x.contradicts === 2);
  assert.ok(!/minuit|nuit|six/.test(heure.text));
  assert.ok(/sept heures/.test(heure.text));
  assert.equal(c.letter.filter((x) => x.trap).length, 4);
  assert.ok(c.letter.filter((x) => x.trap).every((x) => !x.wrong));
  assert.deepEqual(c.letter.filter((x) => x.wrong).map((x) => x.id), ['l1', 'l4', 'l6']);
});
test('Céline : la fiche est repliée au départ et le message d’erreur ne révèle pas combien de phrases sont justes', async () => {
  const src = await (await import('node:fs/promises')).readFile(new URL('../js/missions/ch1-celine.js', import.meta.url), 'utf8');
  assert.ok(!/open: true/.test(src));
  assert.ok(!/Au moins une/.test(src));
});
test('Céline : la 3e aide donne les numéros des phrases fausses', () => {
  const c = m('ch1-celine');
  assert.match(c.hints[2].text, /1, 4 et 6/);
});
test('Johan : les 6 notes forment BAGAGE, toutes valides, et la réponse est acceptée sans accent ni casse', () => {
  const j = m('ch1-johan');
  assert.equal(noteWord(j.notes), 'BAGAGE');
  assert.ok(j.notes.every((n) => NOTES[n]));
  assert.equal(checkAnswer('bagage', j.answers), true);
  assert.equal(checkAnswer('Bagages', j.answers), false);
});
test('Johan : les 7 notes de référence sont toutes différentes et croissantes', () => {
  const hz = Object.values(NOTES).map((n) => n.hz).sort((a, b) => a - b);
  assert.equal(new Set(hz).size, 7);
  assert.equal(Object.keys(NOTES).sort().join(''), 'ABCDEFG');
  assert.equal(NOTES.A.solfege, 'la'); assert.equal(NOTES.C.solfege, 'do');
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
test('les 5 missions du chapitre 1 ne sont plus des brouillons', () => {
  for (const x of MISSIONS.filter((x) => x.chapter === 1)) assert.notEqual(x.draft, true, x.id);
});
