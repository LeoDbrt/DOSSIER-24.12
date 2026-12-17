import test from 'node:test';
import assert from 'node:assert/strict';
import { MASTERMIND, FINALS } from '../data/ch6.js';
import { score, randomSecret, isWin, candidates } from '../js/lib/mastermind.js';

test('Mastermind : score() compte les bien placés et les mal placés', () => {
  assert.deepEqual(score(['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd']), { well: 4, misplaced: 0 });
  assert.deepEqual(score(['a', 'b', 'c', 'd'], ['b', 'a', 'd', 'c']), { well: 0, misplaced: 4 });
  assert.deepEqual(score(['a', 'b', 'c', 'd'], ['a', 'c', 'e', 'f']), { well: 1, misplaced: 1 });
  assert.deepEqual(score(['a', 'b', 'c', 'd'], ['e', 'f', 'e', 'f']), { well: 0, misplaced: 0 });
  assert.deepEqual(score(['a', 'a', 'b', 'c'], ['a', 'b', 'a', 'a']), { well: 1, misplaced: 2 }, 'les doublons ne comptent pas deux fois');
  assert.equal(isWin(score(['a', 'b'], ['a', 'b']), 2), true);
  assert.equal(isWin(score(['a', 'b'], ['b', 'a']), 2), false);
});
test('Mastermind : randomSecret() tire des éléments tous différents, avec le générateur donné', () => {
  const ids = MASTERMIND.products.map((p) => p.id);
  for (let k = 0; k < 50; k++) {
    const s = randomSecret(ids, MASTERMIND.size);
    assert.equal(new Set(s).size, MASTERMIND.size);
    assert.ok(s.every((x) => ids.includes(x)));
  }
  assert.deepEqual(randomSecret(['a', 'b', 'c'], 2, () => 0), ['a', 'b']);
  assert.deepEqual(randomSecret(['a', 'b', 'c'], 3, () => 0.99), ['c', 'b', 'a']);
});
test('Mastermind de Céline : 4 flacons parmi 6 sans doublon, une stratégie simple gagne bien avant la limite d’essais', () => {
  const ids = MASTERMIND.products.map((p) => p.id);
  assert.equal(ids.length, 6); assert.equal(MASTERMIND.size, 4); assert.ok(MASTERMIND.maxTries >= 8 && MASTERMIND.maxTries <= 12);
  assert.equal(new Set(ids.map((i) => MASTERMIND.products.find((p) => p.id === i).ab)).size, 6, 'abréviations toutes différentes');
  const all = candidates(ids, 4, []);
  assert.equal(all.length, 360);
  let worst = 0;
  for (const secret of all) { // joueur logique : il joue toujours une combinaison encore possible
    const tries = []; let n = 0;
    for (;;) {
      const [guess] = candidates(ids, 4, tries); n += 1;
      const r = score(secret, guess); tries.push({ guess, ...r });
      if (isWin(r, 4)) break;
    }
    worst = Math.max(worst, n);
  }
  assert.ok(worst <= MASTERMIND.maxTries, `pire cas ${worst} essais`);
});
test('Mastermind : chaque essai de 4 flacons différents contient toujours au moins 2 bons flacons (c’est l’indice 2 de Céline)', () => {
  const ids = MASTERMIND.products.map((p) => p.id);
  for (const secret of candidates(ids, 4, [])) for (const guess of candidates(ids, 4, [])) { const r = score(secret, guess); assert.ok(r.well + r.misplaced >= 2); }
  assert.ok(FINALS.celine.hints[1].includes('2'));
});
test('Mastermind : textes et couleurs sans emoji, avec le mot « buée » ou « miroir » pour annoncer la suite', () => {
  const emoji = /\p{Extended_Pictographic}/u;
  for (const p of MASTERMIND.products) { assert.match(p.color, /^#[0-9a-f]{6}$/i); assert.match(p.ink, /^#[0-9a-f]{6}$/i); assert.ok(!emoji.test(p.label)); }
  assert.match(MASTERMIND.mirror, /miroir/); assert.ok(MASTERMIND.lost.length > 20);
  assert.ok(!emoji.test(FINALS.celine.intro + FINALS.terry.intro));
});
test('Terry : les rappels de commandes sont dans les indices, pas dans la consigne', () => {
  assert.ok(!/\b(ls|cd|cat)\b/.test(FINALS.terry.intro));
  assert.ok(/ls/.test(FINALS.terry.hints[0]) && /cd/.test(FINALS.terry.hints[0]) && /cat/.test(FINALS.terry.hints[0]));
  assert.ok(FINALS.terry.hints[2].includes('ls -a'));
});
