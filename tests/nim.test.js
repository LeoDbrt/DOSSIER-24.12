import test from 'node:test';
import assert from 'node:assert/strict';
import { NIM } from '../data/ch6.js';
import { isLosing, pomponMove } from '../js/lib/nim.js';

// Gagnant à coup sûr ? (celui qui doit jouer avec `left` objets ; qui prend le dernier perd)
const wins = (left, max) => { const memo = new Map(); const f = (n) => { if (memo.has(n)) return memo.get(n); let r = false; for (let k = 1; k <= Math.min(max, n); k++) { if (n - k === 0) continue; if (!f(n - k)) { r = true; break; } } if (n === 1) r = false; memo.set(n, r); return r; }; return f(left); };

test('Nim : isLosing() correspond bien aux positions perdantes (vérifié par recherche exhaustive)', () => {
  for (let n = 1; n <= 40; n++) assert.equal(isLosing(n, 3), !wins(n, 3), `n=${n}`);
});
test('Nim : Pompon laisse toujours une position perdante quand il le peut, et ne prend jamais plus que permis', () => {
  for (let n = 2; n <= 40; n++) {
    const m = pomponMove(n, () => 0.5, 3);
    assert.ok(m >= 1 && m <= 3 && m <= n - 1, `n=${n} m=${m}`);
    if (!isLosing(n, 3)) assert.ok(isLosing(n - m, 3), `n=${n}`);
  }
  assert.equal(pomponMove(1, Math.random, 3), 1);
});
test('Nim : en prenant 1 puis en complétant à 4, Johan gagne contre tous les coups possibles de Pompon', () => {
  const johanWins = (left) => { // left = savonnettes avant le tour de Johan, qui applique la stratégie
    const k = isLosing(left, 3) ? 1 : (left - 1) % 4;
    const rest = left - k;
    if (rest === 0) return false; // il a pris la dernière
    for (let m = 1; m <= Math.min(3, rest); m++) if (m < rest && !johanWins(rest - m)) return false; // m === rest : Pompon prend la dernière
    return true;
  };
  assert.equal(johanWins(NIM.start), true);
  assert.equal(johanWins(NIM.start - 1), false, 'sans bon premier coup, la stratégie ne suffit plus');
  assert.ok(wins(NIM.start, NIM.max), 'le premier joueur gagne avec une partie parfaite');
});
test('Nim : tout autre premier coup que 1 perd contre Pompon parfait', () => {
  for (const first of [2, 3]) assert.equal(isLosing(NIM.start - first, 3), false, `après ${first}, Pompon peut remettre une position perdante`);
  assert.equal(isLosing(NIM.start - 1, 3), true);
});
