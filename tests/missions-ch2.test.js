import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { EVIDENCES } from '../data/suspects.js';
import { PROOFS } from '../data/config.js';
import { checkAnswer } from '../js/lib/codes.js';
import { cleanGlitch } from '../js/lib/glitch.js';
import { hasSolidAlibi, solidAlibis } from '../js/lib/alibis.js';
import { createSequence, checkTaps } from '../js/lib/simon.js';
import { acceptCode } from '../js/pages/tv.js';

const m = (id) => MISSIONS.find((x) => x.id === id);

test('Terry : le bruit est retiré et l’heure de la modification est 22 parmi les leurres 21 et 23', () => {
  const t = m('ch2-terry');
  const clean = t.lines.map(cleanGlitch);
  assert.ok(t.lines.every((l) => /[#%§&@$]/.test(l)), 'chaque ligne est bruitée');
  assert.ok(clean.every((l) => !/[#%§&@$]/.test(l)));
  assert.match(clean.find((l) => /Modification/.test(l)), /22 h 04/);
  assert.ok(clean.some((l) => /21 h/.test(l)) && clean.some((l) => /23 h/.test(l)));
  assert.equal(checkAnswer('22', t.answers), true);
  assert.equal(checkAnswer('21', t.answers), false);
  assert.match(t.rewardText, /22/);
});
test('alibis : solide = couvre l’heure ET un témoin', () => {
  assert.equal(hasSolidAlibi({ from: 21, to: 23, witness: true }, 22), true);
  assert.equal(hasSolidAlibi({ from: 21, to: 22.5, witness: false }, 22), false);
  assert.equal(hasSolidAlibi({ from: 21, to: 23, witness: true }, 23), false);
  assert.equal(hasSolidAlibi({ from: 21, to: 23, witness: true }, 20), false);
});
test('Céline et Johan : à 22 h, sauveteur et coiffeur sont écartés, pas à 21 h 15', () => {
  const c = m('ch2-celine'); const j = m('ch2-johan');
  assert.deepEqual(solidAlibis(c.testimonies, 22), ['sauveteur']);
  assert.deepEqual(solidAlibis(j.testimonies, 22), ['coiffeur']);
  const all = [...solidAlibis(c.testimonies, 22), ...solidAlibis(j.testimonies, 22)].sort();
  assert.deepEqual(all, [...EVIDENCES.find((e) => e.id === 'alibi22h').clears].sort());
  assert.notDeepEqual(solidAlibis(j.testimonies, 21.25), ['coiffeur']);
  assert.equal(c.testimonies.length + j.testimonies.length, 5);
  assert.equal(checkAnswer('22', c.hourAnswers), true);
  assert.equal(checkAnswer('21', c.hourAnswers), false);
  for (const t of [...c.testimonies, ...j.testimonies]) assert.ok(t.id && t.text && Number.isFinite(t.from) && Number.isFinite(t.to) && typeof t.witness === 'boolean');
});
test('Lou : une manche de 3 notes sur 4 pastilles, preuve « studio » = 417', () => {
  const l = m('ch2-lou');
  const seq = createSequence(l.round, () => 0.5);
  assert.equal(seq.length, 3);
  assert.ok(seq.every((n) => n >= 0 && n <= 3));
  assert.equal(checkTaps(seq, seq), 'complete');
  assert.equal(checkTaps(seq, [(seq[0] + 1) % 4]), 'wrong');
  assert.equal(PROOFS.studio.includes('417'), true);
  assert.match(l.rewardText, /417/);
});
test('Charly : une seule bonne image, aucun texte à lire, aides en voix, image de cachette', () => {
  const c = m('ch2-charly');
  assert.equal(c.choices.filter((x) => x === c.correct).length, 1);
  assert.equal(c.choices.length, 4);
  assert.ok(c.hints.every((h) => h.voice && !h.text));
  assert.ok(c.rewardImage);
});
test('chaque mission du chapitre 2 a son module, un joueur et 3 aides', () => {
  const list = MISSIONS.filter((x) => x.chapter === 2);
  assert.deepEqual(list.map((x) => x.player).sort(), ['celine', 'charly', 'johan', 'lou', 'terry']);
  for (const x of list) {
    assert.equal(existsSync(`js/missions/${x.id}.js`), true, x.id);
    assert.equal(x.hints.length, 3, x.id);
  }
});
test('TV : les deux preuves du chapitre 2, rien d’autre', () => {
  assert.equal(acceptCode('proof', { id: 'studio', answer: '417' }).ok, true);
  assert.equal(acceptCode('proof', { id: 'studio', answer: '22' }).ok, false);
  assert.equal(acceptCode('proof', { id: 'alibi22h', answer: '22' }).ok, true);
});
