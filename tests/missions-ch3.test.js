import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { EVIDENCES, SUSPECTS } from '../data/suspects.js';
import { remainingSuspects } from '../js/lib/suspects.js';
import { PROOFS, PRINTS_CODE, PLANNING_CODE, BOOT_CODE, CHAPTER_PROOFS, MODIFICATION_HOUR, ALIBI_CODE, CAVE_CODE, EXIT_CODE } from '../data/config.js';
import { ROOMS, ENVELOPE_ROOM, BOOT_ROOM, BOOT_NEWS, BOOT_ALERT, TRAIL, TIMELINES, STRIPS, DECOY_STRIPS } from '../data/ch3.js';
import { IMAGES, AUDIO } from '../data/assets.js';
import { VOICES } from '../data/voices.js';
import { MATERIAL } from '../data/material.js';
import { resolveTimes, orderOf, toMinutes } from '../js/lib/timeline.js';
import { stepAngles } from '../js/lib/steps.js';
import { NOTES } from '../data/notes.js';
import { isCorrectOrder } from '../js/lib/ordering.js';
import { acceptCode } from '../js/pages/tv.js';
import { boardView } from '../js/ui/board.js';
import { answerSheet } from '../js/lib/answers.js';

const m = (id) => MISSIONS.find((x) => x.id === id);
const ch3 = MISSIONS.filter((x) => x.chapter === 3);

test('chapitre 3 : une mission par joueur, plus la mission de remplacement de Terry', () => {
  assert.deepEqual(ch3.map((x) => x.id).sort(),
    ['ch3-celine', 'ch3-charly', 'ch3-johan', 'ch3-lou', 'ch3-terry', 'ch3-terry-botte']);
  assert.equal(m('ch3-terry-botte').substituteFor, 'charly');
  assert.ok(ch3.every((x) => !x.draft), 'aucune mission du chapitre 3 en brouillon');
});
test('chapitre 3 : chaque mission a son module chargeable', () => {
  for (const x of ch3) assert.ok(existsSync(`js/missions/${x.id}.js`), x.id);
});
test('chapitre 3 : les images et les sons appelés existent dans le manifeste', () => {
  for (const x of ch3) if (x.rewardImage) assert.ok(x.rewardImage in IMAGES, x.rewardImage);
  for (const id of ['ui-print', 'scene-boot', ...SUSPECTS.map((s) => `silhouette-${s.id}`)]) assert.ok(id in IMAGES, id);
  for (const id of ['intro', 'found']) assert.ok(`voice-ch3-charly-${id}` in AUDIO, id);
  assert.deepEqual(Object.keys(VOICES).sort(), Object.keys(AUDIO).sort());
  for (const id of Object.keys(AUDIO).filter((a) => a.startsWith('voice-ch3-'))) assert.match(VOICES[id], /\S/, `texte de ${id}`);
});

test('énigme de l’enveloppe : la pièce choisie existe et son énigme ne la nomme pas', () => {
  assert.ok(ENVELOPE_ROOM in ROOMS);
  for (const [id, room] of Object.entries(ROOMS)) {
    assert.ok(room.label && room.riddle, id);
    const word = room.keyword.toLowerCase();
    assert.ok(!room.riddle.toLowerCase().includes(word), `l’énigme de « ${id} » ne contient pas « ${word} »`);
  }
});

test('Lou : il y a deux lutins aux bottes identiques à l’empreinte, et la preuve ne les écarte pas encore', () => {
  const l = m('ch3-lou');
  assert.deepEqual([...l.correct].sort(), ['pompon', 'technicien']);
  assert.deepEqual(l.suspects.sort(), SUSPECTS.map((s) => s.id).sort());
  const empreintes = EVIDENCES.find((e) => e.id === 'empreintes');
  assert.deepEqual(empreintes.clears, [], 'duel technicien contre Pompon jusqu’au chapitre 6');
  assert.deepEqual([...empreintes.marks].sort(), ['pompon', 'technicien']);
  assert.match(l.rewardText, new RegExp(PRINTS_CODE));
  assert.ok(l.hints.every((h) => !h.text.includes(PRINTS_CODE)));
});
test('après les chapitres 2 et 3 il reste exactement deux suspects : le technicien et Pompon', () => {
  const all = SUSPECTS.map((s) => s.id);
  const upToCh3 = EVIDENCES.filter((e) => ['alibi22h', 'studio', 'empreintes', 'planning'].includes(e.id));
  assert.deepEqual(remainingSuspects(all, upToCh3).sort(), ['pompon', 'technicien']);
});

test('planning : le code à 3 chiffres se lit dans l’ordre Terry, Céline, Johan', () => {
  assert.match(PLANNING_CODE, /^\d{3}$/);
  assert.match(PRINTS_CODE, /^\d{3}$/);
  assert.notEqual(PLANNING_CODE, PRINTS_CODE);
  ['terry', 'celine', 'johan'].forEach((p, i) => {
    const mission = m(`ch3-${p}`);
    assert.match(mission.rewardText, new RegExp(`chiffre : ${PLANNING_CODE[i]}`), p);
  });
});
for (const who of ['terry', 'celine', 'johan']) {
  test(`chronologie de ${who} : les écarts de temps donnent une seule heure par événement, donc un seul ordre`, () => {
    const t = TIMELINES[who];
    const times = resolveTimes(t.clues);
    assert.deepEqual(Object.keys(times).sort(), t.events.map((e) => e.id).sort(), 'tous les événements ont une heure');
    assert.equal(new Set(Object.values(times)).size, t.events.length, 'aucune heure en double');
    assert.deepEqual(orderOf(times), t.order);
    assert.ok(!isCorrectOrder(t.events.map((e) => e.id), t.order), 'les cartes ne sont pas affichées dans le bon ordre');
  });
  test(`chronologie de ${who} : chaque indice est indispensable, et un seul est donné sur la page`, () => {
    const t = TIMELINES[who];
    t.clues.forEach((c, i) => {
      const rest = t.clues.filter((_, j) => j !== i);
      assert.ok(Object.keys(resolveTimes(rest)).length < t.events.length, `sans l’indice ${i + 1}, il manque une heure`);
    });
    assert.equal(t.clues.filter((c) => c.given).length, 1);
    assert.equal(t.clues.find((c) => c.given).kind, 'at');
  });
  test(`chronologie de ${who} : la bande de l’enveloppe, les aides et la page disent la même chose`, () => {
    const t = TIMELINES[who];
    const mission = m(`ch3-${who}`);
    const strip = STRIPS.find((s) => s.player === who);
    const written = t.clues.filter((c) => !c.given).map((c) => c.text);
    assert.deepEqual(strip.lines, written);
    const hintText = mission.hints.map((h) => h.text).join('\n');
    for (const line of written) assert.ok(hintText.includes(line), `une aide donne : ${line}`);
    assert.equal(mission.hints.length, 3);
    assert.equal(mission.timeline, who);
  });
}
test('chronologies : les heures de départ viennent du chapitre 2, sans contradiction', () => {
  const terry = TIMELINES.terry.clues.find((c) => c.given);
  assert.equal(toMinutes(terry.at), MODIFICATION_HOUR * 60);
  const johan = resolveTimes(TIMELINES.johan.clues);
  const celine = resolveTimes(TIMELINES.celine.clues);
  assert.equal(celine.scissors, toMinutes('21:45'), 'le palefrenier entendait déjà les ciseaux à 21 h 45');
  assert.equal(johan.rehearsal, toMinutes('21:00'), 'la voisine a vu Pompon sortir de la répétition à 21 h');
});
test('résolution des heures : un conflit est signalé', () => {
  assert.throws(() => resolveTimes([{ kind: 'at', event: 'a', at: '10:00' }, { kind: 'at', event: 'a', at: '11:00' }]));
  assert.throws(() => resolveTimes([{ kind: 'at', event: 'a', at: '10:00' }, { kind: 'at', event: 'b', at: '10:30' },
    { kind: 'shift', from: 'a', to: 'b', minutes: 10 }]));
});

test('bandes du planning : 6 bandes, 3 repérées par un symbole de joueur, la bande de Johan dans la botte', () => {
  assert.equal(STRIPS.length, 6);
  assert.equal(new Set(STRIPS.map((s) => s.mark)).size, 6, 'une marque différente par bande');
  for (const s of STRIPS) assert.ok(`symbol-${s.mark}` in IMAGES, s.mark);
  assert.equal(STRIPS.filter((s) => s.inBoot).length, 1);
  assert.equal(STRIPS.find((s) => s.inBoot).player, 'johan');
  assert.equal(DECOY_STRIPS.length, 3);
  assert.deepEqual(STRIPS.filter((s) => s.player).map((s) => s.player).sort(), ['celine', 'johan', 'terry']);
  // Les bandes ne doivent pas se trahir avec les marques des symboles du chapitre 1 de chaque joueur.
  const marks = Object.fromEntries(STRIPS.filter((s) => s.player).map((s) => [s.player, s.mark]));
  for (const p of ['terry', 'celine', 'johan']) assert.equal(marks[p], m(`ch1-${p}`).symbol, `marque de ${p} = son symbole du chapitre 1`);
});

test('traces de pas : le jeu n’utilise plus la pièce mystérieuse', () => {
  assert.ok(!('scene-mystery-room' in IMAGES));
  assert.equal(m('ch3-charly').kind, 'steps');
  assert.equal(m('ch3-terry-botte').kind, 'steps');
  assert.ok(existsSync(IMAGES['ui-print']));
  assert.match(readFileSync(IMAGES['ui-print'], 'utf8'), /<svg/);
});
test('traces de pas : 6 empreintes dans le cadre, assez écartées pour des doigts de 3 ans', () => {
  const W = 318, H = 384; // cadre de référence d’un téléphone étroit (px)
  const px = TRAIL.prints.map(([x, y]) => [x / 100 * W, y / 100 * H]);
  assert.equal(TRAIL.prints.length, 6);
  for (const [x, y] of px) assert.ok(x >= 36 && x <= W - 36 && y >= 36 && y <= H - 36, 'une empreinte de 72 px tient dans le cadre');
  for (let i = 0; i < px.length; i += 1) for (let j = i + 1; j < px.length; j += 1) {
    assert.ok(Math.hypot(px[i][0] - px[j][0], px[i][1] - px[j][1]) >= 84, `empreintes ${i} et ${j} trop proches`);
  }
  assert.ok(TRAIL.prints[0][1] > TRAIL.prints.at(-1)[1], 'la piste monte : départ en bas, arrivée en haut');
});
test('stepAngles : chaque empreinte regarde la suivante (0° = vers le haut, 90° = vers la droite)', () => {
  assert.deepEqual(stepAngles([[50, 80], [50, 40]]), [0, 0], 'tout droit vers le haut, la dernière garde la direction');
  assert.deepEqual(stepAngles([[20, 50], [60, 50], [60, 90]]), [90, 180, 180]);
  assert.equal(Math.round(stepAngles([[50, 50], [30, 30]])[0]), -45);
  assert.deepEqual(stepAngles([[10, 10]]), [0]);
});
test('la botte : l’écran de fin explique en images (botte, flèche, maison) et en une phrase ce qu’elle cache et à qui elle sert', () => {
  assert.ok(existsSync(IMAGES['ui-house']));
  const src = readFileSync('js/missions/ch3-charly.js', 'utf8');
  for (const cls of ['boot-explain', 'bes-house', 'bes-arrow']) assert.match(src, new RegExp(cls), cls);
  for (const id of ['ch3-charly', 'ch3-terry-botte']) {
    assert.match(m(id).rewardText, /botte/); assert.match(m(id).rewardText, /bande/); assert.match(m(id).rewardText, /Johan/);
  }
  assert.equal(m('ch3-terry-botte').rewardText, m('ch3-charly').rewardText);
});
test('la botte : le message est celui demandé, repris partout (écran de fin, récompense, télé)', () => {
  assert.equal(BOOT_NEWS, 'La botte du lutin cache une bande de papier du planning. Cherche cette botte dans la maison, prends la bande et donne-la à Johan.');
  for (const id of ['ch3-charly', 'ch3-terry-botte']) assert.equal(m(id).rewardText, BOOT_NEWS, id);
});
test('la botte : un code à 3 chiffres, unique, tapé sur la télé, montre le message à tout le monde sans bloquer le chapitre', () => {
  assert.match(BOOT_CODE, /^\d{3}$/);
  const others = [...Object.values(PROOFS).flat(), ALIBI_CODE, CAVE_CODE, EXIT_CODE, PRINTS_CODE, PLANNING_CODE];
  assert.ok(!others.includes(BOOT_CODE), 'code déjà utilisé ailleurs');
  for (const id of ['ch3-charly', 'ch3-terry-botte']) assert.equal(m(id).tvCode, BOOT_CODE, id);
  assert.equal(acceptCode('boot', { answer: BOOT_CODE }).ok, true);
  assert.equal(acceptCode('boot', { answer: '000' }).ok, false);
  assert.equal(acceptCode('proof', { id: 'empreintes', answer: BOOT_CODE }).ok, false, 'ce n’est pas une preuve');
  assert.deepEqual([...CHAPTER_PROOFS[3]].sort(), ['empreintes', 'planning'], 'le chapitre 3 ne dépend pas de la botte');
  assert.match(JSON.stringify(answerSheet()), new RegExp(BOOT_CODE), 'la page admin indique le code');
});
test('la botte est cachée dans une pièce choisie par Léo, sans la nommer à l’écran', () => {
  assert.ok(BOOT_ROOM in ROOMS);
  assert.match(MATERIAL.find((x) => x.id === 'boot').detail, new RegExp(ROOMS[BOOT_ROOM].label));
});
test('Charly : aide = tuto animé, et la mission de Terry est une copie en texte', () => {
  const c = m('ch3-charly'); const t = m('ch3-terry-botte');
  assert.deepEqual(c.hints, [{ tuto: true }]);
  assert.ok(t.hints.every((h) => h.text && !h.tuto));
  assert.equal(t.rewardImage, c.rewardImage);
});

test('TV : les deux preuves du chapitre 3 sont acceptées, les mauvais codes refusés', () => {
  assert.deepEqual(CHAPTER_PROOFS[3].sort(), ['empreintes', 'planning']);
  assert.deepEqual(CHAPTER_PROOFS[2].sort(), ['alibi22h', 'studio']);
  assert.equal(acceptCode('proof', { id: 'empreintes', answer: PRINTS_CODE }).ok, true);
  assert.equal(acceptCode('proof', { id: 'planning', answer: PLANNING_CODE }).ok, true);
  assert.equal(acceptCode('proof', { id: 'planning', answer: PRINTS_CODE }).ok, false);
  assert.equal(acceptCode('proof', { id: 'empreintes', answer: '000' }).ok, false);
  assert.deepEqual(Object.keys(PROOFS).sort(), ['alibi22h', 'botte', 'empreintes', 'horloge', 'melodie', 'menteur', 'planning', 'studio', 'symbole']);
});
test('tableau d’enquête : les empreintes marquent deux suspects sans en écarter aucun', () => {
  const view = boardView(['suspects-open', 'alibi22h', 'studio', 'empreintes']);
  const slots = view.find((s) => s.id === 'suspects').slots;
  const by = (id) => slots.find((s) => s.id === id);
  assert.deepEqual(by('technicien').marks, ['empreintes']);
  assert.deepEqual(by('pompon').marks, ['empreintes']);
  assert.deepEqual(by('sauveteur').marks, []);
  assert.equal(by('technicien').cleared, false);
  assert.equal(by('pompon').cleared, false);
  assert.equal(slots.filter((s) => !s.cleared).length, 2);
});

test('matériel : l’enveloppe, la botte et la pièce choisie sont dans la liste à préparer', () => {
  const env = MATERIAL.find((x) => x.id === 'envelope');
  assert.match(env.detail, /5 cartes/);
  assert.match(env.detail, new RegExp(ROOMS[ENVELOPE_ROOM].label));
  assert.match(env.detail, /print\.html/);
  assert.ok(MATERIAL.find((x) => x.id === 'boot'));
});
test('feuille de réponses : chapitre 3', () => {
  const sheet = answerSheet().find((c) => c.n === 3);
  const mission = (id) => sheet.missions.find((x) => x.id === id);
  assert.equal(sheet.missions.length, 6);
  assert.match(mission('ch3-lou').answer, /technicien.*Pompon/i);
  assert.match(mission('ch3-lou').answer, new RegExp(PRINTS_CODE));
  assert.match(mission('ch3-terry').answer, /passe-partout.*lampe.*registre/i);
  assert.match(mission('ch3-charly').answer, /botte/i);
  assert.deepEqual(sheet.tv.map((t) => t.code), [PRINTS_CODE, PLANNING_CODE, BOOT_CODE]);
  assert.match(sheet.tv[0].label, /empreintes/i);
});

test('ENVELOPE_ROOM est l’identifiant d’une pièce de ROOMS (sinon les pages TV, admin et impression ne se chargent pas)', () => {
  assert.ok(Object.hasOwn(ROOMS, ENVELOPE_ROOM), `ENVELOPE_ROOM = « ${ENVELOPE_ROOM} », identifiants possibles : ${Object.keys(ROOMS).join(', ')}`);
});

test('TV : un tableau d’éléments ne doit jamais être passé tel quel à append() (il s’afficherait « [object HTMLDivElement] »)', () => {
  const src = readFileSync('js/pages/tv.js', 'utf8');
  assert.doesNotMatch(src, /panel\.append\([^;]*title\),\s*info\)/, 'utiliser ...info');
  assert.match(src, /panel\.append\([^;]*title\),\s*\.\.\.info\)/);
  assert.match(src, /const info = \[[\s\S]*?\]\.filter\(Boolean\);/, 'les entrées vides (null) sont retirées de info');
});

test('annonce de la botte sur la télé : un jingle, puis assez de temps pour lire en grand avant de rétrécir', () => {
  assert.ok(BOOT_ALERT.showMs >= 6000 && BOOT_ALERT.showMs <= 12000, 'ni trop court pour lire, ni interminable');
  assert.ok(BOOT_ALERT.notes.length >= 4 && BOOT_ALERT.notes.every((n) => n in NOTES));
  assert.ok(BOOT_ALERT.repeat >= 1);
  const src = readFileSync('js/pages/tv.js', 'utf8');
  // Responsive : l'annonce vit dans la scène mise à l'échelle et sa carte n'a jamais de hauteur imposée (le fond suit le texte).
  assert.match(src, /stage\.append\(veil\)/, 'annonce ajoutée dans la scène, pas dans le body');
  assert.doesNotMatch(src, /height:\s*`\$\{/, 'aucune hauteur en pixels imposée à la carte');
  assert.doesNotMatch(src, /getBoundingClientRect\(\);[\s\S]{0,40}innerWidth/);
  for (const word of ['BOOT_ALERT', 'boot-veil', 'boot-fly', 'melodyToWav']) assert.match(src, new RegExp(word), word);
  const css = readFileSync('css/tv.css', 'utf8');
  assert.match(css, /prefers-reduced-motion[\s\S]*boot-fly/, 'mouvement supprimé si l’utilisateur le demande');
});
