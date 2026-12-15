import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { EVIDENCES } from '../data/suspects.js';
import { PROOFS, MODIFICATION_HOUR } from '../data/config.js';
import { checkAnswer } from '../js/lib/codes.js';
import { cleanGlitch } from '../js/lib/glitch.js';
import { hasSolidAlibi, solidAlibis } from '../js/lib/alibis.js';
import { createGrowingSequence, createGrowingGame } from '../js/lib/simon.js';
import { acceptCode } from '../js/pages/tv.js';

const m = (id) => MISSIONS.find((x) => x.id === id);

test('Terry : une seule modification manuelle réussie, heure en hexadécimal, horloge en retard de 2 h', () => {
  const t = m('ch2-terry');
  assert.equal(t.lines.length, 8);
  const clean = t.lines.map(cleanGlitch);
  const rows = clean.map((l) => l.match(/^0x([0-9A-F]{2}) h \d{2} \| (\S+) \| (\S+) \| (\S+)$/));
  assert.ok(rows.every(Boolean), 'toutes les lignes sont lisibles une fois nettoyées');
  const looksLike = rows.filter((r) => r[3] === 'MODIFICATION');
  assert.equal(looksLike.length, 3);
  const good = looksLike.filter((r) => r[2] !== 'SYSTEME' && r[4] === 'OK');
  assert.equal(good.length, 1);
  assert.equal(parseInt(good[0][1], 16) + t.clockLateHours, MODIFICATION_HOUR);
  assert.match(t.note, /retarde de 2 heures/);
  assert.equal(checkAnswer('22', t.answers), true);
  assert.equal(checkAnswer('20', t.answers), false);
  assert.ok(t.hints.every((h) => !/22/.test(h.text)), 'aucune aide ne donne la réponse');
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
test('Céline et Johan : les témoins de chacun parlent des lutins de l’autre, consigne avec le prénom du partenaire', () => {
  const c = m('ch2-celine'); const j = m('ch2-johan');
  const ids = (x) => x.testimonies.map((t) => t.id).sort();
  assert.deepEqual(c.witnesses.map((w) => w.about).sort(), ids(j));
  assert.deepEqual(j.witnesses.map((w) => w.about).sort(), ids(c));
  assert.equal(c.partner, 'johan');
  assert.equal(j.partner, 'celine');
});
test('Lou : la suite grandit d’une note par manche, de 1 à 8', () => {
  const l = m('ch2-lou');
  assert.equal(l.length, 8);
  const seq = createGrowingSequence(l.length, () => 0.5);
  assert.equal(seq.length, 8);
  const game = createGrowingGame(seq);
  for (let round = 1; round <= 8; round += 1) {
    assert.equal(game.round(), round);
    assert.deepEqual(game.current(), seq.slice(0, round));
    for (let i = 0; i < round - 1; i += 1) assert.equal(game.tap(seq[i]), 'partial');
    assert.equal(game.tap(seq[round - 1]), round === 8 ? 'complete' : 'round');
  }
  assert.equal(PROOFS.studio.includes('417'), true);
  assert.match(l.rewardText, /417/);
});
test('Lou : une erreur fait rejouer la manche en cours, sans repartir de zéro', () => {
  const game = createGrowingGame([0, 1, 2]);
  assert.equal(game.tap(0), 'round');
  assert.equal(game.tap(0), 'partial');
  assert.equal(game.tap(3), 'wrong');
  assert.equal(game.round(), 2);
  assert.equal(game.tap(0), 'partial');
  assert.equal(game.tap(1), 'round');
});
test('Charly : une ombre, trois images, une seule bonne, aide = tuto animé, image de cachette', () => {
  const c = m('ch2-charly');
  assert.equal(c.choices.length, 3);
  assert.equal(c.choices.filter((x) => x === c.correct).length, 1);
  assert.deepEqual(c.hints, [{ tuto: true }]);
  assert.ok(c.rewardImage);
});
test('chaque mission du chapitre 2 a son module, un joueur et ses aides', () => {
  const list = MISSIONS.filter((x) => x.chapter === 2);
  assert.deepEqual(list.map((x) => x.player).sort(), ['celine', 'charly', 'johan', 'lou', 'terry']);
  for (const x of list) {
    assert.equal(existsSync(`js/missions/${x.id}.js`), true, x.id);
    assert.equal(x.hints.length, x.player === 'charly' ? 1 : 3, x.id);
  }
});
test('TV : les deux preuves du chapitre 2, rien d’autre', () => {
  assert.equal(acceptCode('proof', { id: 'studio', answer: '417' }).ok, true);
  assert.equal(acceptCode('proof', { id: 'studio', answer: '22' }).ok, false);
  assert.equal(acceptCode('proof', { id: 'alibi22h', answer: '58' }).ok, true);
  assert.equal(acceptCode('proof', { id: 'alibi22h', answer: '22' }).ok, false);
});
test('Céline et Johan : chacun reçoit un seul chiffre du code TV', () => {
  assert.match(m('ch2-celine').rewardText, /Ton chiffre : 5 \(le premier\)/);
  assert.match(m('ch2-johan').rewardText, /Ton chiffre : 8 \(le second\)/);
  assert.doesNotMatch(m('ch2-celine').rewardText, /58|8/);
  assert.doesNotMatch(m('ch2-johan').rewardText, /58|5/);
});
