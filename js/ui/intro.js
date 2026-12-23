// Introduction animée (sans parole) de l'écran commun : la maison de nuit, les lumières qui s'éteignent, les sept cadeaux qui
// disparaissent, un lutin qui s'éloigne dans la neige, puis le titre.
// Tout est dessiné en SVG sur la scène 1920x1080 et calculé comme une fonction du temps : update(t) donne l'image à t secondes.
// On peut donc l'afficher à n'importe quel instant (tests, captures) et elle reste fluide sur une vieille TV.
import { el } from './dom.js';
import { SILENT } from './sfx.js';

export const INTRO_DURATION = 28;
const NS = 'http://www.w3.org/2000/svg';
const C = { night: '#0E2D21', deep: '#14352B', forest: '#1B5039', pine: '#2B7A52', mint: '#8FD0B8', pale: '#E3F0E8', snow2: '#CFE3D8',
  print: '#9CC1AE', cream: '#FBF7EF', gold: '#F2B93B', red: '#D63B30', redDark: '#A82E25', brown: '#8A5632', brownDark: '#6E4527' };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => { const k = clamp(x); return k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2; };
export const prog = (t, a, b) => ease(lin(t, a, b));
export const back = (x) => { const k = clamp(x); return 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2; };
export function keyframes(t, pts) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1]; const [t1, v1] = pts[i]; return lerp(v0, v1, (t - t0) / (t1 - t0)); }
  }
  return pts[pts.length - 1][1];
}

// Chronologie (secondes). Les lumières vacillent lentement (jamais plus de 3 changements par seconde) puis s'éteignent.
// Faut-il jouer l'intro ? Une seule fois par appareil ; ?intro=1 ou le bouton « Revoir l'introduction » la forcent.
// Avec « réduire les animations » (réglage du système), on la saute, sauf si on la demande exprès.
export function introWanted({ seen, forced, reducedMotion }) {
  if (forced) return true;
  return !seen && !reducedMotion;
}

export const TIMELINE = {
  house: [0, 5.4], room: [5, 16.2], snow: [15.5, 23.6], title: [23, INTRO_DURATION],
  dark: [[0, 0], [8.5, 0], [9.0, 0.5], [9.6, 0.15], [10.1, 0.65], [10.6, 0.4], [11.2, 0.8], [99, 0.8]],
  vanish: (i) => 11.6 + i * 0.5,   // le cadeau n° i disparaît (7 cadeaux : de 11,6 s à 14,6 s)
  walk: [16.5, 22.6],              // le lutin traverse la neige
};
// Bruitages du film, à la seconde près : { t, name, gain, rate }. Les pas tombent quand un pied du lutin touche la neige (t × 9 = n × π).
export const INTRO_CUES = [
  { t: 8.55, name: 'flick', gain: 0.8 }, { t: 9.65, name: 'flick', gain: 0.6, rate: 1.15 }, { t: 10.2, name: 'flick', gain: 0.8, rate: 0.9 }, { t: 10.65, name: 'dark', gain: 1 },
  ...Array.from({ length: 7 }, (_, i) => ({ t: TIMELINE.vanish(i), name: 'poof', gain: 0.8, rate: [1, 1.12, 0.94, 1.19, 1.06, 1.26, 0.89][i] })),
  ...Array.from({ length: 16 }, (_, i) => ({ t: ((49 + i) * Math.PI) / 9, name: 'step', gain: 0.95 - i * 0.05, rate: i % 2 ? 1.08 : 0.96 })),
  { t: 23.9, name: 'title', gain: 0.9 },
  ...Array.from({ length: 7 }, (_, i) => ({ t: 25.45 + i * 0.16, name: 'pop', gain: 0.45, rate: 0.9 + i * 0.07 })),
];
// Le vent : fort dehors, à peine audible dans le salon, puis il s'éteint avant le titre.
export const windAt = (t) => keyframes(t, [[0, 0], [1, 0.9], [4.8, 0.9], [5.8, 0.18], [15.4, 0.18], [16.6, 0.8], [21.5, 0.8], [23.4, 0]]);

export const GIFTS = [
  { x: 1000, y: 850, w: 120, h: 100, c: C.red, r: C.cream }, { x: 1125, y: 862, w: 100, h: 80, c: C.mint, r: C.gold },
  { x: 1420, y: 858, w: 130, h: 96, c: C.gold, r: C.red }, { x: 1560, y: 850, w: 110, h: 84, c: C.pine, r: C.gold },
  { x: 1225, y: 905, w: 96, h: 70, c: C.cream, r: C.red }, { x: 1345, y: 910, w: 110, h: 76, c: C.red, r: C.mint },
  { x: 1690, y: 872, w: 96, h: 74, c: C.mint, r: C.red },
];

function build(doc) {
  const s = (tag, attrs = {}, ...kids) => {
    const n = doc.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const g = (attrs, ...kids) => s('g', attrs, ...kids);
  const rect = (x, y, w, h, fill, extra = {}) => s('rect', { x, y, width: w, height: h, fill, ...extra });
  const circle = (cx, cy, r, fill, extra = {}) => s('circle', { cx, cy, r, fill, ...extra });
  const path = (d, fill, extra = {}) => s('path', { d, fill, ...extra });
  const star4 = (r) => `M0 ${-r} Q${r * 0.14} ${-r * 0.14} ${r} 0 Q${r * 0.14} ${r * 0.14} 0 ${r} Q${-r * 0.14} ${r * 0.14} ${-r} 0 Q${-r * 0.14} ${-r * 0.14} 0 ${-r} Z`;

  // ---------- éléments communs
  const sky = (parent, withMoon, moonX) => {
    parent.append(rect(0, 0, 1920, 1080, C.deep));
    const stars = g({});
    const dots = Array.from({ length: 26 }, (_, i) => {
      const d = circle((i * 241) % 1900 + 10, (i * 97) % 430 + 20, 2 + (i % 3), C.cream);
      stars.append(d);
      return d;
    });
    parent.append(stars);
    if (withMoon) parent.append(circle(moonX, 210, 150, C.cream, { opacity: 0.07 }), circle(moonX, 210, 92, C.cream), circle(moonX + 42, 190, 82, C.deep));
    return (t) => dots.forEach((d, i) => d.setAttribute('opacity', (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7))).toFixed(3)));
  };
  const fir = (x, y, h) => {
    const tier = (apex, base, hw) => path(`M${x} ${y - apex} L${x + hw} ${y - base} L${x - hw} ${y - base} Z`, C.pine);
    return g({}, rect(x - h * 0.04, y - h * 0.1, h * 0.08, h * 0.1, C.brown),
      tier(h, h * 0.55, h * 0.22), tier(h * 0.72, h * 0.28, h * 0.3), tier(h * 0.46, h * 0.06, h * 0.38));
  };
  const snowfall = (n, seed) => {
    const layer = g({});
    const flakes = Array.from({ length: n }, (_, i) => { const f = circle(0, 0, 2 + ((i + seed) % 4), C.cream); layer.append(f); return f; });
    const update = (t) => flakes.forEach((f, i) => {
      const k = i + seed;
      const x = ((k * 379) % 1960) - 20 + Math.sin(t * 0.8 + k) * 24;
      const y = (((k * 211) % 1100) + t * (40 + (k % 5) * 14)) % 1120 - 20;
      f.setAttribute('cx', x.toFixed(1)); f.setAttribute('cy', y.toFixed(1));
      f.setAttribute('opacity', (0.45 + 0.4 * ((k % 3) / 2)).toFixed(2));
    });
    return { g: layer, update };
  };
  // Maison vue de face, base au point (0,0). open : 0 (porte fermée) à 1 (porte grande ouverte).
  const house = (x, y, k) => {
    const door = rect(-35, -150, 70, 150, C.brownDark, { rx: 8 });
    const inner = rect(-35, -150, 70, 150, C.gold, { rx: 8, opacity: 0 });
    const leaf = g({}, door, circle(20, -75, 5, C.gold));
    const glow = (cx) => circle(cx, -150, 150, 'url(#intro-glow)');
    const smoke = Array.from({ length: 4 }, () => circle(0, 0, 10, C.mint, { opacity: 0 }));
    const fan = path('M-35 0 L35 0 L120 60 L-120 60 Z', C.gold, { opacity: 0 });
    const root = g({ transform: `translate(${x} ${y}) scale(${k})` },
      s('ellipse', { cx: 0, cy: 8, rx: 340, ry: 26, fill: C.snow2 }), fan,
      rect(110, -440, 56, 140, C.brown), rect(100, -452, 76, 18, C.brownDark, { rx: 6 }), ...smoke,
      rect(-260, -280, 520, 280, C.brown), rect(-260, -40, 520, 40, C.brownDark, { opacity: 0.5 }),
      path('M-330 -270 L0 -490 L330 -270 Z', C.red), path('M-330 -270 L330 -270 L300 -250 L-300 -250 Z', C.redDark),
      path('M0 -490 L120 -410 Q90 -385 62 -402 Q32 -372 0 -398 Q-32 -372 -62 -402 Q-90 -385 -120 -410 Z', C.cream),
      glow(-135), glow(135),
      rect(-190, -205, 110, 100, C.gold, { rx: 10 }), rect(-190, -158, 110, 8, C.brown), rect(-139, -205, 8, 100, C.brown),
      rect(80, -205, 110, 100, C.gold, { rx: 10 }), rect(80, -158, 110, 8, C.brown), rect(131, -205, 8, 100, C.brown),
      rect(-190, -108, 110, 12, C.cream, { rx: 6 }), rect(80, -108, 110, 12, C.cream, { rx: 6 }),
      inner, leaf, rect(-52, -8, 104, 14, C.pale, { rx: 6 }),
      s('circle', { cx: 0, cy: -178, r: 24, fill: 'none', stroke: C.pine, 'stroke-width': 9 }), circle(-12, -178, 4, C.red), circle(10, -190, 4, C.red));
    return {
      g: root,
      update(t, open = 0) {
        leaf.setAttribute('transform', `translate(-35 0) scale(${(1 - 0.82 * open).toFixed(3)} 1) translate(35 0)`);
        inner.setAttribute('opacity', open.toFixed(2)); fan.setAttribute('opacity', (0.32 * open).toFixed(2));
        smoke.forEach((p, i) => {
          const a = ((t * 0.22 + i / 4) % 1);
          p.setAttribute('cx', (138 + Math.sin(a * 5 + i) * 18 + a * 40).toFixed(1)); p.setAttribute('cy', (-460 - a * 190).toFixed(1));
          p.setAttribute('r', (10 + a * 26).toFixed(1)); p.setAttribute('opacity', (0.5 * (1 - a)).toFixed(2));
        });
      },
    };
  };

  // ---------- scène 1 : la maison de nuit
  const sceneHouse = (() => {
    const root = g({}); const world = g({});
    const twinkle = sky(root, true, 1480);
    const h = house(960, 810, 1);
    const snow = snowfall(80, 0);
    world.append(path('M0 690 C300 600 600 680 900 640 S1500 600 1920 680 V1080 H0Z', C.forest),
      fir(330, 790, 330), fir(560, 800, 240), fir(1520, 800, 280), fir(1730, 790, 360),
      path('M0 800 C400 750 800 810 1200 768 S1700 782 1920 770 V1080 H0Z', C.pale), h.g, snow.g);
    root.append(world);
    return { g: root, update(t) {
      twinkle(t); h.update(t, 0); snow.update(t);
      const k = 1 + 0.28 * prog(t, 0, 5.4);
      world.setAttribute('transform', `translate(960 640) scale(${k.toFixed(4)}) translate(-960 -640)`);
    } };
  })();

  // ---------- scène 2 : le salon, les lumières, les cadeaux
  const giftShape = (gf) => {
    const { w, h } = gf;
    return g({}, rect(-w / 2, -h, w, h, gf.c, { rx: 8 }), rect(-w / 2, -h * 0.28, w, h * 0.28, '#000', { opacity: 0.1, rx: 8 }),
      rect(-w / 2 - 6, -h - 16, w + 12, 24, gf.c, { rx: 8 }), rect(-9, -h - 16, 18, h + 16, gf.r),
      s('ellipse', { cx: -20, cy: -h - 30, rx: 22, ry: 12, fill: gf.r, transform: `rotate(-24 -20 ${-h - 30})` }),
      s('ellipse', { cx: 20, cy: -h - 30, rx: 22, ry: 12, fill: gf.r, transform: `rotate(24 20 ${-h - 30})` }), circle(0, -h - 26, 8, gf.r));
  };
  const LIGHTS = [[100, 80], [84, 108], [116, 112], [70, 138], [100, 150], [132, 142], [52, 168], [84, 176], [116, 180], [148, 170],
    [34, 196], [68, 200], [100, 196], [134, 202], [164, 194]].map(([x, y]) => [976 + x * 3.04, 110 + y * 3.04]);
  const sceneRoom = (() => {
    const root = g({}); const world = g({});
    world.append(rect(-200, 0, 2320, 1080, C.forest), rect(-200, 790, 2320, 300, C.brown), rect(-200, 770, 2320, 28, C.brownDark),
      ...Array.from({ length: 16 }, (_, i) => rect(-200 + i * 160, 798, 4, 300, C.brownDark, { opacity: 0.45 })));
    // fenêtre
    const clip = s('clipPath', { id: 'win-clip' }, rect(200, 220, 340, 400, '#000'));
    const flakes = Array.from({ length: 14 }, (_, i) => circle(0, 0, 3 + (i % 3), C.cream));
    world.append(rect(176, 196, 388, 448, C.brown, { rx: 18 }), rect(200, 220, 340, 400, C.night), circle(370, 330, 56, C.cream), circle(396, 316, 48, C.night),
      clip, g({ 'clip-path': 'url(#win-clip)' }, ...flakes), rect(364, 220, 12, 400, C.brown), rect(200, 414, 340, 12, C.brown),
      rect(150, 620, 440, 22, C.brownDark, { rx: 10 }),
      path('M176 190 Q256 260 250 420 Q244 560 190 640 L150 640 L150 190 Z', C.red), path('M564 190 Q484 260 490 420 Q496 560 550 640 L590 640 L590 190 Z', C.red));
    world.append(rect(800, 250, 190, 150, C.brown, { rx: 10 }), rect(814, 264, 162, 122, C.pale, { rx: 4 }),
      path('M814 386 L870 310 L910 360 L935 328 L976 386 Z', C.pine), circle(940, 294, 14, C.gold));
    const beam = path('M200 620 L540 620 L1000 1080 L-60 1080 Z', 'url(#intro-beam)', { opacity: 0.6 });
    world.append(beam,
      s('ellipse', { cx: 1280, cy: 892, rx: 360, ry: 58, fill: C.red }), s('ellipse', { cx: 1280, cy: 892, rx: 270, ry: 40, fill: C.redDark }),
      s('image', { href: 'assets/img/scenes/sapin.svg', x: 976, y: 110, width: 608, height: 760 }));
    const starTop = g({ transform: 'translate(1280 222)' }, circle(0, 0, 50, C.gold, { opacity: 0.25 }), path(star4(36), C.gold));
    const bulbs = LIGHTS.map(([x, y], i) => {
      const halo = circle(x, y, 20, [C.gold, C.red, C.cream, C.mint][i % 4], { opacity: 0 });
      const bulb = circle(x, y, 8, [C.gold, C.red, C.cream, C.mint][i % 4]);
      world.append(halo, bulb);
      return { halo, bulb };
    });
    world.append(starTop);
    const giftNodes = GIFTS.map((gf) => { const n = giftShape(gf); world.append(n); return n; });
    root.append(world);
    const overlay = rect(0, 0, 1920, 1080, '#04100B', { opacity: 0 });
    const sparkLayer = g({});
    const sparks = GIFTS.map((gf) => { const n = path(star4(1), C.gold, { opacity: 0 }); const m = path(star4(1), C.cream, { opacity: 0 }); sparkLayer.append(n, m); return [n, m]; });
    root.append(overlay, sparkLayer);
    return { g: root, update(t) {
      const dark = keyframes(t, TIMELINE.dark);
      overlay.setAttribute('opacity', dark.toFixed(3)); beam.setAttribute('opacity', (0.55 + 0.45 * dark).toFixed(3));
      bulbs.forEach((b, i) => {
        const on = (0.55 + 0.45 * Math.sin(t * 3 + i * 1.3)) * (1 - clamp(dark * 1.4));
        b.bulb.setAttribute('opacity', (0.25 + 0.75 * on).toFixed(2)); b.halo.setAttribute('opacity', (0.3 * on).toFixed(2));
      });
      starTop.setAttribute('opacity', (1 - clamp(dark * 1.2) * 0.75).toFixed(2));
      flakes.forEach((f, i) => { f.setAttribute('cx', (210 + ((i * 53) % 320) + Math.sin(t + i) * 12).toFixed(1)); f.setAttribute('cy', (230 + ((i * 71 + t * 36) % 380)).toFixed(1)); });
      GIFTS.forEach((gf, i) => {
        const k = prog(t, TIMELINE.vanish(i), TIMELINE.vanish(i) + 0.4);
        const sc = (1 - k).toFixed(3);
        giftNodes[i].setAttribute('transform', `translate(${gf.x} ${(gf.y - 40 * k).toFixed(1)}) rotate(${(k * 14).toFixed(1)}) scale(${sc})`);
        giftNodes[i].setAttribute('opacity', (1 - k > 0.01 ? 1 : 0));
        const a = lin(t, TIMELINE.vanish(i), TIMELINE.vanish(i) + 0.7);
        const r = a > 0 && a < 1 ? 10 + 70 * Math.sin(a * Math.PI) : 0;
        sparks[i][0].setAttribute('transform', `translate(${gf.x} ${gf.y - gf.h / 2 - 40 * a}) rotate(${a * 90})`);
        sparks[i][1].setAttribute('transform', `translate(${gf.x} ${gf.y - gf.h / 2 - 40 * a}) rotate(${45 - a * 60}) scale(0.55)`);
        for (const n of sparks[i]) { n.setAttribute('opacity', r > 0 ? '1' : '0'); n.setAttribute('d', star4(Math.max(1, r))); }
      });
      const p = lin(t, TIMELINE.room[0], TIMELINE.room[1]);
      world.setAttribute('transform', `translate(${(-70 * p).toFixed(1)} 0) translate(960 540) scale(${(1 + 0.05 * p).toFixed(4)}) translate(-960 -540)`);
    } };
  })();

  // ---------- scène 3 : le lutin s'éloigne dans la neige
  const PATH = (sNorm) => ({ x: lerp(470, 1780, sNorm), y: lerp(890, 800, sNorm), sc: lerp(1.15, 0.55, sNorm) });
  const PRINTS = 22;
  const sceneSnow = (() => {
    const root = g({});
    const twinkle = sky(root, true, 1260);
    const h = house(330, 800, 0.9);
    const snow = snowfall(70, 7);
    const printNodes = Array.from({ length: PRINTS }, (_, i) => {
      const sn = 0.02 + (i / PRINTS) * 0.94; const p = PATH(sn);
      const dy = (i % 2 ? 11 : -11) * p.sc;
      const n = g({ transform: `translate(${p.x.toFixed(1)} ${(p.y + dy).toFixed(1)}) scale(${p.sc.toFixed(3)})`, opacity: 0 },
        s('ellipse', { cx: 0, cy: 0, rx: 19, ry: 9, fill: C.print }), s('ellipse', { cx: -30, cy: 0, rx: 10, ry: 6.5, fill: C.print }));
      return { n, sn };
    });
    const lutin = g({});
    const body = g({});
    const legA = g({}, rect(-6, 0, 12, 40, C.night, { rx: 5 }), s('ellipse', { cx: 6, cy: 40, rx: 15, ry: 7, fill: C.night }));
    const legB = g({}, rect(-6, 0, 12, 40, C.night, { rx: 5 }), s('ellipse', { cx: 6, cy: 40, rx: 15, ry: 7, fill: C.night }));
    // Lutin de profil, tout en ombre : grand sac sur le dos (à gauche, il marche vers la droite), bonnet pointu qui retombe en arrière.
    const sack = g({}, s('ellipse', { cx: -46, cy: -62, rx: 40, ry: 46, fill: C.night }), path('M-62 -100 Q-50 -128 -34 -100 Z', C.night), circle(-48, -130, 7, C.night));
    body.append(sack, path('M-14 -108 L24 -108 L28 -44 L-18 -44 Z', C.night), circle(8, -124, 19, C.night),
      path('M-8 -138 Q2 -214 52 -226 Q16 -192 28 -138 Z', C.night), circle(54, -228, 9, C.night));
    lutin.append(legB, legA, body);
    const specks = Array.from({ length: 6 }, () => path(star4(1), C.gold, { opacity: 0 }));
    root.append(path('M0 640 C400 590 700 660 1000 630 S1600 600 1920 650 V1080 H0Z', C.forest),
      ...[1100, 1240, 1390, 1530, 1680, 1830].map((x, i) => fir(x, 640 + (i % 2) * 14, 150 + (i % 3) * 40)),
      path('M0 760 C400 700 900 760 1300 700 S1750 700 1920 690 V1080 H0Z', C.pale),
      path('M0 900 C500 860 1100 920 1920 840 V1080 H0Z', C.snow2),
      h.g, ...printNodes.map((p) => p.n), lutin, ...specks, snow.g);
    return { g: root, update(t) {
      twinkle(t); snow.update(t);
      const open = prog(t, 16.0, 16.9);
      h.update(t, open);
      const sn = lin(t, TIMELINE.walk[0], TIMELINE.walk[1]);
      const p = PATH(sn); const phase = t * 9;
      const bob = -Math.abs(Math.sin(phase)) * 6 * p.sc;
      lutin.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y + bob).toFixed(1)}) scale(${p.sc.toFixed(3)})`);
      legA.setAttribute('transform', `translate(-6 -48) rotate(${(Math.sin(phase) * 26).toFixed(1)})`);
      legB.setAttribute('transform', `translate(8 -48) rotate(${(-Math.sin(phase) * 26).toFixed(1)})`);
      const vis = prog(t, 16.4, 16.9) * (1 - prog(t, 22.0, 23.0));
      lutin.setAttribute('opacity', vis.toFixed(2));
      printNodes.forEach((pn) => pn.n.setAttribute('opacity', (lin(sn, pn.sn, pn.sn + 0.015) * 0.9).toFixed(2)));
      specks.forEach((sp, i) => {
        const a = (t * 1.2 + i / specks.length) % 1;
        sp.setAttribute('transform', `translate(${(p.x - 70 * p.sc - a * 110 * p.sc).toFixed(1)} ${(p.y - 120 * p.sc - a * 30 * p.sc + Math.sin(i * 3 + t * 4) * 8).toFixed(1)})`);
        sp.setAttribute('d', star4(Math.max(1, 12 * p.sc * (1 - a))));
        sp.setAttribute('opacity', (vis * (1 - a)).toFixed(2));
      });
    } };
  })();

  // ---------- scène 4 : le titre
  const sceneTitle = (() => {
    const root = g({});
    root.append(rect(0, 0, 1920, 1080, C.night), circle(960, 540, 640, C.forest, { opacity: 0.55 }));
    const bokeh = [[300, 260, 70, C.gold], [1560, 220, 90, C.mint], [1700, 780, 60, C.gold], [260, 820, 80, C.pine], [1100, 930, 50, C.red]]
      .map(([x, y, r, c]) => { const n = circle(x, y, r, c, { opacity: 0 }); root.append(n); return n; });
    const kicker = s('text', { x: 960, y: 400, 'text-anchor': 'middle', 'font-family': 'Plus Jakarta Sans, system-ui, sans-serif', 'font-size': 56, 'font-weight': 700, 'letter-spacing': 14, fill: C.mint }, 'L’AFFAIRE DES');
    const title = s('text', { x: 960, y: 560, 'text-anchor': 'middle', 'font-family': 'Fraunces, Georgia, serif', 'font-size': 150, 'font-weight': 700, fill: C.cream }, '7 cadeaux disparus');
    const wave = path('M560 610 Q660 580 760 610 T960 610 T1160 610 T1360 610', 'none', { stroke: C.gold, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000 });
    const mini = Array.from({ length: 7 }, (_, i) => { const n = giftShape({ w: 70, h: 56, c: [C.red, C.mint, C.gold, C.pine, C.cream, C.red, C.mint][i], r: [C.cream, C.gold, C.red, C.gold, C.red, C.mint, C.red][i] }); root.append(n); return n; });
    root.append(kicker, title, wave);
    return { g: root, update(t) {
      const tl = t - TIMELINE.title[0];
      bokeh.forEach((b, i) => { b.setAttribute('opacity', (0.22 * prog(tl, 0.2, 1.4) * (0.7 + 0.3 * Math.sin(t * 1.1 + i))).toFixed(3)); });
      kicker.setAttribute('opacity', prog(tl, 0.4, 1.1).toFixed(2)); kicker.setAttribute('transform', `translate(0 ${(24 * (1 - prog(tl, 0.4, 1.1))).toFixed(1)})`);
      title.setAttribute('opacity', prog(tl, 0.9, 1.7).toFixed(2)); title.setAttribute('transform', `translate(0 ${(30 * (1 - prog(tl, 0.9, 1.7))).toFixed(1)})`);
      wave.setAttribute('stroke-dashoffset', (1000 * (1 - prog(tl, 1.8, 2.6))).toFixed(1));
      mini.forEach((m, i) => {
        const k = back(lin(tl, 2.4 + i * 0.16, 2.9 + i * 0.16));
        const bob = Math.sin(t * 2 + i) * 4;
        m.setAttribute('transform', `translate(${(960 + (i - 3) * 150).toFixed(0)} ${(790 + bob).toFixed(1)}) scale(${Math.max(0.001, k).toFixed(3)})`);
      });
    } };
  })();

  const svg = s('svg', { xmlns: NS, viewBox: '0 0 1920 1080', preserveAspectRatio: 'xMidYMid slice', class: 'intro-svg' },
    s('defs', {},
      s('radialGradient', { id: 'intro-glow' }, s('stop', { offset: '0', 'stop-color': C.gold, 'stop-opacity': '0.5' }), s('stop', { offset: '1', 'stop-color': C.gold, 'stop-opacity': '0' })),
      s('linearGradient', { id: 'intro-beam', gradientUnits: 'userSpaceOnUse', x1: '0', y1: '620', x2: '0', y2: '1080' },
        s('stop', { offset: '0', 'stop-color': C.mint, 'stop-opacity': '0.34' }), s('stop', { offset: '1', 'stop-color': C.mint, 'stop-opacity': '0' }))));
  const black = rect(0, 0, 1920, 1080, '#050F0A');
  const SCENES = [[sceneHouse, TIMELINE.house, 0.7, 0.6], [sceneRoom, TIMELINE.room, 0.6, 0.7], [sceneSnow, TIMELINE.snow, 0.7, 0.8], [sceneTitle, TIMELINE.title, 0.8, 0]];
  svg.append(black, ...SCENES.map(([sc]) => sc.g));
  const update = (t) => SCENES.forEach(([sc, [from, to], fi, fo]) => {
    const op = Math.min(fi > 0 ? lin(t, from, from + fi) : 1, fo > 0 ? 1 - lin(t, to - fo, to) : 1);
    const inside = t >= from && t <= to && op > 0.001;
    sc.g.setAttribute('display', inside ? 'inline' : 'none');
    if (inside) { sc.g.setAttribute('opacity', op.toFixed(3)); sc.update(t); }
  });
  return { svg, update };
}

// Affiche l'introduction dans `container`. onDone() est appelé à la fin ou quand on la passe (bouton, Échap, Entrée, espace).
// Renvoie { seek(t), stop() } : seek affiche l'image à t secondes (autoplay: false pour les captures).
export function mountIntro(win, container, { onDone = () => {}, autoplay = true, sfx = SILENT } = {}) {
  const { svg, update } = build(win.document);
  const skip = el('button', { type: 'button', class: 'intro-skip' }, 'Passer');
  const root = el('div', { class: 'intro', role: 'img', 'aria-label': 'Introduction : la nuit de Noël, les cadeaux disparaissent' }, svg, skip);
  container.append(root);
  let raf = 0; let start = null; let over = false; let before = 0;
  const wind = sfx.loop('wind');
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } };
  function stop() { over = true; wind.stop(); win.cancelAnimationFrame(raf); win.removeEventListener('keydown', onKey); }
  function finish() { if (over) return; stop(); onDone(); }
  const tick = (now) => {
    if (over) return;
    if (start === null) start = now;
    const t = (now - start) / 1000;
    if (t >= INTRO_DURATION) { update(INTRO_DURATION - 0.001); finish(); return; }
    // Si l'image a sauté (onglet caché), on ne rejoue pas d'un coup tous les sons manqués.
    if (t - before < 0.5) for (const c of INTRO_CUES) if (c.t > before && c.t <= t) sfx.play(c.name, c);
    wind.level(windAt(t)); before = t;
    update(t); raf = win.requestAnimationFrame(tick);
  };
  skip.addEventListener('click', finish);
  win.addEventListener('keydown', onKey);
  update(0);
  if (autoplay) raf = win.requestAnimationFrame(tick);
  return { seek: update, stop: () => { stop(); root.remove(); } };
}
