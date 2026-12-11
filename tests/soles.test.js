import test from 'node:test';
import assert from 'node:assert/strict';
import { soleSvg, sameSole, differences, matchingSuspects, SOLE_FEATURES } from '../js/lib/soles.js';
import { SOLE_TARGET, SOLES } from '../data/ch3.js';
import { SUSPECTS } from '../data/suspects.js';

test('semelle : même dessin = même semelle, un détail change = semelle différente', () => {
  assert.equal(sameSole(SOLE_TARGET, { ...SOLE_TARGET }), true);
  assert.equal(sameSole(SOLE_TARGET, { ...SOLE_TARGET, studs: SOLE_TARGET.studs + 1 }), false);
  assert.deepEqual(differences(SOLE_TARGET, { ...SOLE_TARGET, toe: 'pointed' }), ['toe']);
  assert.deepEqual(differences(SOLE_TARGET, SOLE_TARGET), []);
});
test('semelles : une carte par lutin suspect, deux cartes identiques à l’empreinte, les trois autres à un seul détail près', () => {
  assert.deepEqual(Object.keys(SOLES).sort(), SUSPECTS.map((s) => s.id).sort());
  const same = matchingSuspects(SOLE_TARGET, SOLES);
  assert.deepEqual(same.sort(), ['pompon', 'technicien']);
  for (const [id, sole] of Object.entries(SOLES)) {
    if (same.includes(id)) continue;
    assert.equal(differences(SOLE_TARGET, sole).length, 1, `${id} diffère d’exactement un détail`);
  }
  // Les trois leurres diffèrent chacun par un détail différent : on ne peut pas tout repérer d’un seul coup d’œil.
  const kinds = Object.entries(SOLES).filter(([id]) => !same.includes(id)).map(([, s]) => differences(SOLE_TARGET, s)[0]);
  assert.equal(new Set(kinds).size, 3);
});
test('semelle : le dessin est un SVG autonome qui change avec chaque détail', () => {
  const base = soleSvg(SOLE_TARGET);
  assert.match(base, /^<svg[^>]+viewBox="0 0 120 240"/);
  assert.doesNotMatch(base, /<script|onload|href=/i);
  for (const feature of SOLE_FEATURES) {
    const other = { ...SOLE_TARGET };
    other[feature] = feature === 'toe' ? 'pointed' : feature === 'studs' ? 4 : feature === 'notch' ? 'right' : !SOLE_TARGET.band;
    assert.notEqual(soleSvg(other), base, `le détail « ${feature} » est visible dans le dessin`);
  }
  assert.equal(soleSvg(SOLE_TARGET), soleSvg({ ...SOLE_TARGET }), 'dessin stable');
});
test('semelle : un détail inconnu est refusé', () => {
  assert.throws(() => soleSvg({ ...SOLE_TARGET, toe: 'carre-fou' }));
  assert.throws(() => soleSvg({ ...SOLE_TARGET, studs: 9 }));
});
