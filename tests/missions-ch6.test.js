import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { SUSPECTS, EVIDENCES } from '../data/suspects.js';
import { remainingSuspects } from '../js/lib/suspects.js';
import { PROOFS, BOOT_CODE, PRINTS_CODE, PLANNING_CODE, ALIBI_CODE, CAVE_CODE, EXIT_CODE, FINAL_CODES } from '../data/config.js';
import { ACCUSATION, CASE_CLOSED, FINALS, CAVE, NIM } from '../data/ch6.js';
import { IMAGES, IMAGES_PORTRAIT } from '../data/assets.js';
import { MATERIAL } from '../data/material.js';
import { satisfies, solutions, isSolution } from '../js/lib/sequence.js';
import { acceptCode } from '../js/pages/tv.js';
import { answerSheet } from '../js/lib/answers.js';

const ch6 = MISSIONS.filter((x) => x.chapter === 6);
const emoji = /\p{Extended_Pictographic}/u;

test('moteur d’ordre : chaque type d’indice se vérifie sur un ordre donné', () => {
  const o = ['a', 'b', 'c', 'd'];
  assert.equal(satisfies(o, { t: 'first', a: 'a' }), true);
  assert.equal(satisfies(o, { t: 'last', a: 'd' }), true);
  assert.equal(satisfies(o, { t: 'before', a: 'a', b: 'c' }), true);
  assert.equal(satisfies(o, { t: 'before', a: 'c', b: 'a' }), false);
  assert.equal(satisfies(o, { t: 'offset', a: 'a', b: 'c', n: 2 }), true);
  assert.equal(satisfies(o, { t: 'offset', a: 'c', b: 'a', n: 2 }), false);
  assert.equal(satisfies(o, { t: 'notnext', a: 'a', b: 'c' }), true);
  assert.equal(satisfies(o, { t: 'notnext', a: 'a', b: 'b' }), false);
  assert.equal(satisfies(o, { t: 'notfirst', a: 'b' }), true);
  assert.equal(satisfies(o, { t: 'notlast', a: 'd' }), false);
  assert.throws(() => satisfies(o, { t: 'inconnu', a: 'a' }));
});
test('moteur d’ordre : solutions() énumère toutes les permutations qui respectent tous les indices', () => {
  const found = solutions(['a', 'b', 'c'], [{ t: 'before', a: 'a', b: 'b' }]);
  assert.equal(found.length, 3);
  assert.deepEqual(solutions(['a', 'b'], [{ t: 'first', a: 'a' }, { t: 'first', a: 'b' }]), []);
  assert.equal(isSolution(['a', 'b', 'c'], ['a', 'b', 'c'], [{ t: 'before', a: 'a', b: 'c' }]), true);
  assert.equal(isSolution(['a', 'c'], ['a', 'b', 'c'], []), false); // il manque une carte
});

test('chapitre 6 : une énigme finale par adulte (Terry, Céline, Johan), aucune en brouillon', () => {
  assert.deepEqual(ch6.map((x) => x.id).sort(), ['ch6-celine', 'ch6-johan', 'ch6-terry']);
  assert.ok(ch6.every((x) => !x.draft && x.hints.length === 3));
  assert.deepEqual(Object.fromEntries(ch6.map((x) => [x.player, x.kind])), { terry: 'terminal', celine: 'mastermind', johan: 'nim' });
  for (const x of ch6) assert.ok(existsSync(`js/missions/${x.id}.js`), x.id);
});
test('énigmes finales : chaque cachette (à l’étage, sans nommer la pièce) a une photo connue, en version paysage et portrait et un code TV à 3 chiffres unique', () => {
  const codes = Object.values(FINAL_CODES);
  assert.equal(codes.length, 3);
  for (const who of ['terry', 'celine', 'johan']) {
    assert.match(FINAL_CODES[who], /^\d{3}$/);
    assert.ok(FINALS[who].hideout.image in IMAGES, who);
    assert.ok(existsSync(IMAGES[FINALS[who].hideout.image]), who);
    assert.ok(FINALS[who].hideout.text.length > 20);
    assert.ok(existsSync(IMAGES_PORTRAIT[FINALS[who].hideout.image]), who);
    assert.match(FINALS[who].hideout.text, /à l’étage/, who);
    assert.ok(!/chambre|salle de bain|grenier|sous-sol|salon|cuisine|entrée/.test(FINALS[who].hideout.text), who);
  }
  const others = [...Object.values(PROOFS).flat(), BOOT_CODE, PRINTS_CODE, PLANNING_CODE, ALIBI_CODE, CAVE_CODE, EXIT_CODE, '56431'];
  for (const c of codes) assert.ok(!others.includes(c), `code déjà utilisé : ${c}`);
  assert.equal(new Set(codes).size, 3);
});
test('chaque mission finale a son code TV et sa cachette dans la récompense', () => {
  for (const x of ch6) {
    const who = x.player;
    assert.equal(x.giftCode, FINAL_CODES[who]);
    assert.equal(x.tvCode, undefined, 'le code n’est pas affiché sur le téléphone');
    assert.equal(x.giftImage, FINALS[who].hideout.image);
    assert.equal(x.giftText, FINALS[who].hideout.text);
    assert.equal(x.finalOf, who);
  }
});

test('accusation : avant elle il reste deux suspects, après elle seul Pompon', () => {
  const upToCh5 = EVIDENCES.filter((e) => e.id !== 'accusation');
  assert.deepEqual(remainingSuspects(SUSPECTS.map((s) => s.id), upToCh5).sort(), ['pompon', 'technicien']);
  const accusation = EVIDENCES.find((e) => e.id === 'accusation');
  assert.deepEqual(accusation.clears, ['technicien']);
  assert.deepEqual(remainingSuspects(SUSPECTS.map((s) => s.id), EVIDENCES), ['pompon']);
});
test('accusation : seule l’accusation de Pompon est acceptée, le technicien est refusé avec une explication', () => {
  assert.equal(ACCUSATION.culprit, 'pompon');
  assert.deepEqual([...ACCUSATION.options].sort(), ['pompon', 'technicien']);
  assert.equal(acceptCode('accuse', { id: 'pompon' }).ok, true);
  assert.equal(acceptCode('accuse', { id: 'technicien' }).ok, false);
  assert.equal(acceptCode('accuse', { id: 'popstar' }).ok, false);
  assert.equal(acceptCode('accuse', null).ok, false);
  assert.ok(ACCUSATION.wrong.technicien.length > 40);
  assert.ok(!('pompon' in ACCUSATION.wrong));
});
test('codes des cadeaux : la TV accepte le bon code de chacun, et seulement le sien', () => {
  for (const who of ['terry', 'celine', 'johan']) {
    assert.equal(acceptCode('final', { id: who, answer: FINAL_CODES[who] }).ok, true);
    assert.equal(acceptCode('final', { id: who, answer: ' ' + FINAL_CODES[who].split('').join(' ') }).ok, true);
  }
  assert.equal(acceptCode('final', { id: 'terry', answer: FINAL_CODES.celine }).ok, false);
  assert.equal(acceptCode('final', { id: 'lou', answer: FINAL_CODES.terry }).ok, false);
  assert.equal(acceptCode('final', null).ok, false);
});

test('conclusion de l’enquête : des phrases courtes, sans emoji, sans musique, qui tiennent en moins d’une minute', () => {
  assert.ok(CASE_CLOSED.lines.length >= 5 && CASE_CLOSED.lines.length <= 9);
  for (const l of CASE_CLOSED.lines) { assert.ok(l.length > 10 && l.length <= 130, l); assert.ok(!emoji.test(l), l); }
  assert.ok(CASE_CLOSED.lineMs >= 3000 && CASE_CLOSED.lineMs <= 7000);
  assert.ok(CASE_CLOSED.lines.length * CASE_CLOSED.lineMs <= 60000);
  assert.ok(CASE_CLOSED.lines[0].includes('Pompon'), 'la première phrase désigne le coupable');
  assert.equal(CASE_CLOSED.notes, undefined, 'plus de berceuse sur cet écran');
  const tv = readFileSync('js/pages/tv.js', 'utf8');
  const solved = tv.slice(tv.indexOf('function solvedPanel'), tv.indexOf('function giftsPanel'));
  assert.ok(solved.length > 200 && !/Audio|melodyToWav|\.play\(/.test(solved), 'aucun son dans l’écran de conclusion');
});
test('conclusion : elle ne révèle aucune cachette (les cachettes arrivent avec les énigmes)', () => {
  const text = CASE_CLOSED.lines.join(' ').toLowerCase();
  for (const word of ['sous-sol', 'grenier', 'armoire', 'cave', 'étage', 'derrière', 'chambre', 'salle de bain']) assert.ok(!text.includes(word), word);
});

test('atelier secret : deux cadeaux bonus avec image connue, et le code de la porte est à 4 chiffres', () => {
  assert.equal(CAVE.gifts.length, 2);
  for (const g of CAVE.gifts) { assert.ok(g.image in IMAGES); assert.ok(existsSync(IMAGES[g.image])); assert.ok(g.text.length > 20); assert.ok(!emoji.test(g.text)); }
  assert.ok(CAVE.title.length > 5 && CAVE.welcome.length > 20 && CAVE.goodbye.length > 10);
  assert.ok(existsSync('js/ui/cave.js'));
});
test('matériel : les trois cachettes d’étage et les deux cadeaux bonus sont dans la liste de l’organisateur', () => {
  const ids = MATERIAL.map((m) => m.id);
  assert.ok(ids.includes('hideouts-upstairs'));
  assert.ok(ids.includes('hideouts-cellar'));
});

test('feuille de réponses : le chapitre 6 donne l’accusation, les trois énigmes, les codes TV et le code de la porte', () => {
  const sheet = answerSheet().find((c) => c.n === 6);
  assert.equal(sheet.missions.length, 3);
  for (const m of sheet.missions) assert.ok(m.answer.length > 20 && !/préparation/i.test(m.answer), m.id);
  const codes = sheet.tv.map((t) => t.code);
  for (const c of [...Object.values(FINAL_CODES), CAVE_CODE]) assert.ok(codes.includes(c), c);
  assert.ok(sheet.tv.some((t) => /accusation/i.test(t.label)));
});

test('TV : chapitre 6 construit en quatre étapes, avec la conclusion sur la scène 1920×1080', () => {
  const src = readFileSync('js/pages/tv.js', 'utf8');
  for (const stage of ["'accuse'", "'solved'", "'gifts'", "'cave'"]) assert.ok(src.includes(stage), stage);
  assert.ok(src.includes('CASE_CLOSED') && src.includes('ACCUSATION') && src.includes('CAVE_CODE'));
});
test('cave.js : pas d’exception à prévoir dans le test de publication', () => {
  const src = readFileSync('tests/publish.test.js', 'utf8');
  assert.ok(!src.includes("'js/pages/detective.js -> ../ui/cave.js'"));
});

test('Johan : le jeu des savonnettes (Nim) est réglé pour que le premier joueur puisse gagner, et pas par hasard', () => {
  assert.equal(NIM.start % (NIM.max + 1), 2, 'départ = 2 modulo 4 : prendre 1 laisse une position perdante à Pompon');
  assert.ok(NIM.start >= 15 && NIM.start <= 30 && NIM.max === 3);
  assert.ok(NIM.win.length > 20 && NIM.lose.length > 20 && !emoji.test(NIM.win + NIM.lose));
  assert.ok(FINALS.johan.intro.includes(String(NIM.start)));
  assert.ok(FINALS.johan.hints[2].includes('1, 5, 9, 13, 17'));
});
test('TV : ?ch6=… saute à l’étape voulue et nettoie l’adresse', async () => {
  const { consumeJump, CH6_STAGES } = await import('../js/lib/jump.js');
  const { createStore } = await import('../js/lib/storage.js');
  const mem = new Map();
  const fakeStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: (i) => [...mem.keys()][i], get length() { return mem.size; } };
  const store = createStore(fakeStorage);
  const win = { location: { href: 'https://x.github.io/jeu/index.html?ch6=cadeaux' }, history: { replaceState: (_a, _b, url) => { win.location.href = `https://x.github.io${url}`; } } };
  assert.deepEqual(consumeJump(win, store), { verdict: 'gifts' });
  assert.equal(store.get('tv.verdict'), 'gifts'); assert.equal(store.get('tv.chapter'), 6); assert.equal(store.get('tv.view'), 'play');
  assert.ok(!win.location.href.includes('ch6'));
  assert.equal(consumeJump({ location: { href: 'https://x/?ch6=nimporte' } }, store), null);
  assert.equal(consumeJump({ location: { href: 'https://x/' } }, store), null);
  assert.deepEqual(Object.values(CH6_STAGES).sort(), ['accuse', 'cave', 'gifts', 'solved']);
});
test('téléphone : le code des cadeaux n’apparaît jamais, la consigne renvoie à l’étiquette et à l’étape de la TV', () => {
  for (const x of ch6) {
    assert.ok(x.giftTagNote.includes('étiquette') && x.giftTagNote.includes('Trois cadeaux à retrouver'), x.id);
    assert.ok(!x.giftTagNote.includes(x.giftCode) && !x.giftTagNote.match(/\d{3}/), x.id);
    assert.ok(!JSON.stringify([x.giftImage, x.giftText, x.hints]).includes(x.giftCode), x.id);
  }
});
test('impression : une étiquette par cadeau, avec le bon code', () => {
  const src = readFileSync('js/pages/print.js', 'utf8');
  assert.ok(src.includes('FINAL_CODES') && src.includes('gift-tag'));
  assert.ok(readFileSync('data/material.js', 'utf8').includes('étiquette'));
});
test('photos de cachette : chaque cachette a sa photo paysage ET sa photo portrait, et la TV annonce seulement « à l’étage »', () => {
  const ids = ['charly', 'lou', 'terry', 'celine', 'johan'].map((w) => `scene-hideout-${w}`);
  assert.deepEqual(Object.keys(IMAGES_PORTRAIT).sort(), [...ids].sort());
  for (const id of ids) {
    assert.match(IMAGES[id], /^assets\/img\/photos\/\w+-horizontal\.jpg$/, id);
    assert.match(IMAGES_PORTRAIT[id], /^assets\/img\/photos\/\w+-vertical\.jpg$/, id);
    assert.ok(existsSync(IMAGES[id]) && existsSync(IMAGES_PORTRAIT[id]), id);
  }
  const tv = readFileSync('js/pages/tv.js', 'utf8');
  const gifts = tv.slice(tv.indexOf('function giftsPanel'), tv.indexOf('function cavePanel'));
  assert.match(gifts, /à l’étage/);
  assert.ok(!/chambre|salle de bain/.test(gifts));
});
