import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MISSIONS } from '../data/missions.js';
import { IMAGES, AUDIO } from '../data/assets.js';
import { VOICES, VOICE_BUTTONS } from '../data/voices.js';
import { TUTORIALS } from '../data/tutorials.js';
import { DECK } from '../js/missions/ch1-charly.js';
import { buildTimeline, itemImage } from '../js/lib/tutorial.js';
import { answerSheet } from '../js/lib/answers.js';

const charly = MISSIONS.filter((m) => m.player === 'charly');

test('chaque mission de Charly a son tuto animé : un exemple qui réussit, puis un exemple qui rate', () => {
  assert.deepEqual(Object.keys(TUTORIALS).sort(), charly.map((m) => m.id).sort());
  for (const [id, t] of Object.entries(TUTORIALS)) {
    assert.deepEqual(t.scenes.map((s) => s.outcome), ['ok', 'ko'], id);
    for (const s of t.scenes) {
      assert.ok(s.items.length >= 2, id);
      for (const item of s.items) assert.ok(itemImage(t.layout, item) in IMAGES, `${id} : image ${item}`);
      assert.ok(s.taps.length >= 1 && s.taps.every((i) => i === -1 || (Number.isInteger(i) && i >= 0 && i < s.items.length)), id);
    }
    const [ok, ko] = t.scenes;
    assert.ok(ok.taps.every((i) => i >= 0), `${id} : l’exemple réussi touche de vraies images`);
    assert.ok(ko.taps.length >= 1);
    // Seul le jeu des fantômes ignore un appui dans le vide : ailleurs, l'exemple raté montre une vraie erreur sur une vraie image.
    if (t.layout !== 'ghosts') assert.ok(ko.taps.every((i) => i >= 0), `${id} : l’exemple raté touche une image, pas le vide`);
  }
});

test('chapitre 3 : le tuto suit des empreintes qui brillent jusqu’à une cloche, et l’exemple raté touche une empreinte qui ne brille pas', () => {
  const t = TUTORIALS['ch3-charly'];
  assert.equal(t.layout, 'steps');
  const [ok, ko] = t.scenes;
  for (const s of t.scenes) {
    assert.ok(s.items.every((i) => i === 'print'));
    assert.equal(s.points.length, s.items.length);
    assert.ok(s.points.every(([x, y]) => x >= 10 && x <= 90 && y >= 10 && y <= 90), 'dans le cadre');
    assert.ok(`symbol-${s.reveal}` in IMAGES);
    assert.notEqual(s.reveal, 'boot', 'ne montre pas la vraie botte');
  }
  assert.deepEqual(ok.taps, [0, 1, 2], 'dans l’ordre des empreintes');
  assert.ok(ko.taps[0] > 0, 'l’exemple raté touche une empreinte qui n’est pas la prochaine');
});

test('jeux de Charly : le texte et les images ne se sélectionnent pas au double-clic', () => {
  const css = readFileSync(new URL('../css/mobile.css', import.meta.url), 'utf8');
  assert.match(css, /\.no-select[^{]*\{[^}]*user-select:\s*none/);
  assert.match(css, /\.no-select[^{]*img[^{]*\{[^}]*-webkit-user-drag:\s*none/);
  for (const f of ['js/ui/mission-host.js', 'js/ui/tutorial.js']) assert.match(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /no-select/, f);
});

test('le tuto ne contient aucun texte : seulement des identifiants d’images et des nombres', () => {
  const strings = [];
  const walk = (v) => { if (typeof v === 'string') strings.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(TUTORIALS);
  assert.ok(strings.every((s) => /^[a-z]+$/.test(s)), `texte trouvé : ${strings.filter((s) => !/^[a-z]+$/.test(s))}`);
});

test('chapitre 1 : l’exemple utilise des symboles absents du paquet de la vraie mission (et pas l’étoile)', () => {
  const items = TUTORIALS['ch1-charly'].scenes.flatMap((s) => s.items);
  assert.ok(items.every((i) => !DECK.includes(i) && i !== 'star'), items.join());
  const ok = TUTORIALS['ch1-charly'].scenes[0];
  assert.equal(ok.taps.length, 2);
  assert.equal(ok.items[ok.taps[0]], ok.items[ok.taps[1]], 'l’exemple réussi touche deux images identiques');
  const ko = TUTORIALS['ch1-charly'].scenes[1];
  assert.notEqual(ko.items[ko.taps[0]], ko.items[ko.taps[1]], 'l’exemple raté touche deux images différentes');
});

test('chapitre 2 : cloche en exemple réussi, traîneau en exemple raté, jamais le sapin, le cadeau ni la bougie', () => {
  const [ok, ko] = TUTORIALS['ch2-charly'].scenes;
  assert.equal(ok.shadow, 'bell');
  assert.equal(ok.items[ok.taps[0]], 'bell');
  assert.equal(ko.items[ko.taps[0]], 'sled');
  for (const s of [ok, ko]) assert.ok(s.items.every((i) => !['tree', 'gift', 'candle'].includes(i)));
});

test('chapitre 4 : l’exemple ne montre ni l’étoile ni les images de la vraie grille', () => {
  const items = TUTORIALS['ch4-assistant'].scenes.flatMap((s) => s.items);
  assert.ok(!items.includes('star'));
  for (const real of ['candle', 'sled', 'moon', 'mitten', 'candy', 'bell']) assert.ok(!items.includes(real), real);
});

test('les aides de Charly sont le tuto : une seule aide, l’ampoule relance le tuto', () => {
  for (const m of charly) assert.deepEqual(m.hints, [{ tuto: true }], m.id);
  for (const m of MISSIONS.filter((x) => x.player !== 'charly')) assert.equal(m.hints.length, 3, m.id);
});

test('la page admin indique « tuto animé » pour Charly, plus « (voix) »', () => {
  const sheet = answerSheet().flatMap((c) => c.missions).filter((m) => m.player === 'Charly');
  assert.ok(sheet.length >= 5);
  for (const m of sheet) assert.deepEqual(m.hints, ['Tuto animé : un exemple qui réussit, un exemple qui rate, puis « À toi ! » (l’ampoule le relance)'], m.id);
});

test('voix : boutons désactivés, aucun fichier audio réclamé, plus de voix de fin au chapitre 2 ni d’aides parlées', () => {
  assert.equal(VOICE_BUTTONS, false);
  assert.deepEqual(Object.keys(VOICES).sort(), Object.keys(AUDIO).sort());
  assert.ok(!('voice-ch2-charly-gift' in AUDIO));
  assert.ok(Object.keys(AUDIO).every((id) => !/hint/.test(id)), 'plus d’aide parlée');
  const check = readFileSync(new URL('../scripts/release-check.mjs', import.meta.url), 'utf8');
  assert.match(check, /VOICE_BUTTONS/, 'release-check doit tenir compte du réglage des voix');
});

test('le dessin de la main existe', () => {
  assert.ok(IMAGES['ui-hand']);
  assert.ok(existsSync(new URL(`../${IMAGES['ui-hand']}`, import.meta.url)));
  assert.ok(existsSync(new URL(`../${IMAGES['ui-continue']}`, import.meta.url)));
});

test('chronologie du tuto : la main va vers l’image, touche, puis le résultat s’affiche', () => {
  const [ok, ko] = TUTORIALS['ch1-charly'].scenes;
  const t = buildTimeline(ok);
  assert.deepEqual(t.steps.map((s) => s.type), ['move', 'tap', 'move', 'tap', 'result']);
  assert.deepEqual(t.steps.filter((s) => s.type === 'tap').map((s) => s.index), ok.taps);
  assert.deepEqual(t.steps.at(-1), { type: 'result', outcome: 'ok', hit: ok.taps, at: t.steps.at(-1).at });
  const ats = t.steps.map((s) => s.at);
  assert.deepEqual([...ats].sort((a, b) => a - b), ats, 'les étapes sont dans l’ordre du temps');
  assert.ok(t.duration > ats.at(-1) && t.duration < 12000);
  assert.equal(buildTimeline(ko).steps.at(-1).outcome, 'ko');
  const fast = buildTimeline(ok, { speed: 0.1 });
  assert.ok(fast.duration < t.duration / 5, 'mouvement réduit : tout va plus vite');
  const empty = buildTimeline({ items: ['bell', 'tree'], taps: [-1], outcome: 'ko' });
  assert.deepEqual(empty.steps.map((s) => [s.type, s.index ?? s.to]), [['move', -1], ['tap', -1], ['result', undefined]]);
});
