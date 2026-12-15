import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { PROOFS, CHAPTER_PROOFS } from '../data/config.js';
import { SUSPECTS, EVIDENCES } from '../data/suspects.js';
import { PROOF_CODES, BADGE, badgeResult, programText, LIAR, TRAIL, LULLABY, FLAG_SYMBOL, GHOSTS } from '../data/ch5.js';
import { IMAGES, AUDIO } from '../data/assets.js';
import { VOICES } from '../data/voices.js';
import { NOTES } from '../data/notes.js';
import { followTrail, trailPath, judgeTrail } from '../js/lib/trail.js';
import { remainingSuspects } from '../js/lib/suspects.js';
import { acceptCode } from '../js/pages/tv.js';
import { answerSheet } from '../js/lib/answers.js';
import { checkAnswer } from '../js/lib/codes.js';

const ch5 = MISSIONS.filter((m) => m.chapter === 5);
const m = (id) => ch5.find((x) => x.id === id);
const IDS = ['horloge', 'menteur', 'botte', 'symbole', 'melodie'];

test('chapitre 5 : une mission par joueur, trois aides chacune, voix pour Charly, rien en brouillon', () => {
  assert.deepEqual(ch5.map((x) => x.player).sort(), ['celine', 'charly', 'johan', 'lou', 'terry']);
  assert.ok(ch5.every((x) => x.hints.length === 3 && !x.draft));
  assert.ok(m('ch5-charly').hints.every((h) => h.voice && h.voice in AUDIO));
  assert.ok(ch5.filter((x) => x.player !== 'charly').every((x) => x.hints.every((h) => typeof h.text === 'string' && h.text.length > 10)));
});
test('chapitre 5 : cinq preuves à trois chiffres, toutes différentes, saisies à la TV, chacune donnée par sa mission', () => {
  assert.deepEqual(Object.keys(PROOF_CODES).sort(), [...IDS].sort());
  const all = [...Object.values(PROOF_CODES), ...Object.values(PROOFS).flat().filter((c) => !Object.values(PROOF_CODES).includes(c))];
  assert.equal(new Set(all).size, all.length, 'deux preuves ont le même code');
  assert.ok(Object.values(PROOF_CODES).every((c) => /^\d{3}$/.test(c)));
  assert.deepEqual([...CHAPTER_PROOFS[5]].sort(), [...IDS].sort());
  for (const id of IDS) {
    assert.equal(acceptCode('proof', { id, answer: PROOF_CODES[id] }).ok, true, id);
    assert.equal(acceptCode('proof', { id, answer: '000' }).ok, false, id);
  }
  const proofOf = { 'ch5-terry': 'horloge', 'ch5-celine': 'menteur', 'ch5-lou': 'botte', 'ch5-charly': 'symbole', 'ch5-johan': 'melodie' };
  for (const [mission, proof] of Object.entries(proofOf)) assert.match(m(mission).rewardText, new RegExp(PROOF_CODES[proof]), mission);
});
test('Terry : le programme du badge affiche 1295 minutes, soit 21 h 35, réponse tolérante', () => {
  assert.equal(badgeResult(), 1295);
  assert.equal(`${Math.floor(badgeResult() / 60)}h${badgeResult() % 60}`, '21h35');
  assert.ok(BADGE.loops >= 4 && BADGE.evenAdd !== BADGE.oddAdd, 'le programme doit exiger de suivre la boucle');
  assert.match(programText(), /t = 1260/);
  for (const typed of ['21h35', '21 h 35', '21:35', '2135', '21H35']) assert.ok(checkAnswer(typed, m('ch5-terry').answers), typed);
  for (const typed of ['21h53', '12h35', '22h35', '1295', '']) assert.ok(!checkAnswer(typed, m('ch5-terry').answers), typed);
});
test('Céline : une seule déclaration est démentie par les faits, celle de Pompon', () => {
  assert.equal(LIAR.statements.length, 5);
  assert.deepEqual(LIAR.statements.map((s) => s.who).sort(), SUSPECTS.map((s) => s.id).sort());
  assert.deepEqual(LIAR.statements.filter((s) => s.lie).map((s) => s.who), ['pompon']);
  assert.ok(LIAR.facts.length >= 3 && LIAR.facts.every((f) => f.length > 15));
});
test('Lou : trois pistes arrivent à la porte mais une seule passe par la flaque, lieux cachés derrière des lettres', () => {
  const verdicts = Object.fromEntries(Object.keys(TRAIL.starts).map((id) => [id, judgeTrail(TRAIL.grid, TRAIL.starts[id], TRAIL.marks)]));
  assert.equal(Object.values(verdicts).filter((v) => v.reaches).length, 3, 'trois pistes doivent arriver à la porte');
  assert.deepEqual(Object.entries(verdicts).filter(([, v]) => v.reaches && v.paint).map(([id]) => id), [TRAIL.answer]);
    const ends = Object.values(TRAIL.starts).map((s) => followTrail(TRAIL.grid, s.x, s.y).end);
  assert.ok(ends.includes('dead') && ends.includes('loop'), 'il faut une impasse et une boucle');
  assert.ok(followTrail(TRAIL.grid, TRAIL.starts[TRAIL.answer].x, TRAIL.starts[TRAIL.answer].y).steps >= 10, 'piste trop courte');
  assert.ok(Object.keys(TRAIL.starts).every((id) => /^[A-E]$/.test(id)));
  assert.notEqual(TRAIL.answer, 'A', 'la bonne lettre ne doit pas être la première');
  assert.ok(TRAIL.grid.every((row) => row.length === TRAIL.grid[0].length));
  assert.ok(trailPath(['>>X'], 0, 0).length === 3);
});
test('trail : suit les flèches, s’arrête sur un cul-de-sac, sort de la carte, détecte une boucle', () => {
  assert.deepEqual(followTrail(['>>X'], 0, 0), { end: 'target', steps: 2 });
  assert.equal(followTrail(['>>o'], 0, 0).end, 'dead');
  assert.equal(followTrail(['>>>'], 0, 0).end, 'out');
  assert.equal(followTrail(['><'], 0, 0).end, 'loop');
  assert.equal(followTrail(['.>X'], 0, 0).end, 'dead');
});
test('Johan : la berceuse de Pompon a 7 notes de la gamme, au moins 4 différentes', () => {
  assert.equal(LULLABY.length, 7);
  assert.ok(LULLABY.every((n) => n in NOTES));
  assert.ok(new Set(LULLABY).size >= 4);
});
test('Charly : cadeaux fantômes à attraper (pas un choix d’images), images et voix présentes', () => {
  assert.equal(FLAG_SYMBOL, 'gift');
  assert.equal(m('ch5-charly').kind, 'ghosts');
  assert.equal(m('ch5-charly').count, GHOSTS.count);
  assert.ok(GHOSTS.count >= 4 && GHOSTS.count <= 6);
  assert.equal(m('ch5-charly').rewardImage, `symbol-${FLAG_SYMBOL}`);
  for (const id of ['scene-stage-flag', 'scene-north-map']) {
    assert.ok(IMAGES[id], id);
    assert.ok(existsSync(new URL(`../${IMAGES[id]}`, import.meta.url)), `fichier manquant : ${IMAGES[id]}`);
  }
  for (const id of ['intro', 'hint1', 'hint2', 'hint3', 'found']) assert.ok(VOICES[`voice-ch5-charly-${id}`], id);
});
test('chapitre 5 : après les cinq preuves, cinq pistes pointent Pompon, mais le technicien n’est pas encore écarté', () => {
  const all = SUSPECTS.map((s) => s.id);
  const found = EVIDENCES.filter((e) => ['alibi22h', 'studio', 'empreintes', 'planning', ...IDS].includes(e.id));
  assert.deepEqual(remainingSuspects(all, found).sort(), ['pompon', 'technicien']);
  assert.ok(IDS.every((id) => EVIDENCES.find((e) => e.id === id).marks.includes('pompon')));
});
test('page admin : les 5 missions du chapitre 5 et leurs 5 codes de TV', () => {
  const c5 = answerSheet().find((c) => c.n === 5);
  assert.equal(c5.missions.length, 5);
  assert.deepEqual(c5.tv.map((t) => t.code).sort(), Object.values(PROOF_CODES).sort());
  assert.match(c5.missions.find((x) => x.id === 'ch5-terry').answer, /21 h 35/);
  assert.match(c5.missions.find((x) => x.id === 'ch5-celine').answer, /Pompon/);
  assert.match(c5.missions.find((x) => x.id === 'ch5-lou').answer, /scène/i);
  assert.match(c5.missions.find((x) => x.id === 'ch5-charly').answer, /cadeaux fantômes/);
  assert.match(c5.missions.find((x) => x.id === 'ch5-johan').answer, /MI.*SOL/i);
});
