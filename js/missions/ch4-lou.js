// Lou : trois labyrinthes de plus en plus grands. Le lutin des archives avance d'une case par flèche ; il n'y a pas d'échec.
// Sa réussite donne le mot-code qui ouvre les dossiers des autres, puis son cadeau (voir mission-host).
import { el } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { MAZES } from '../../data/ch4.js';
import { createMazeGame } from '../lib/maze.js';
import { feedback, say } from './common.js';

const ARROWS = [
  { dir: 'up', glyph: '▲', label: 'Haut', key: 'ArrowUp' }, { dir: 'left', glyph: '◄', label: 'Gauche', key: 'ArrowLeft' },
  { dir: 'right', glyph: '►', label: 'Droite', key: 'ArrowRight' }, { dir: 'down', glyph: '▼', label: 'Bas', key: 'ArrowDown' },
];

export function mount(root, { done, askQuit }) {
  const msg = feedback();
  const counter = el('p', { class: 'round-count', role: 'status' });
  const board = el('div', { class: 'maze', role: 'img', 'aria-label': 'Labyrinthe : le lutin doit rejoindre le cadeau' });
  let level = 0; let game = createMazeGame(MAZES[0]); let finished = false; let locked = false; const timers = [];
  const draw = () => {
    const maze = MAZES[level]; const pos = game.pos();
    board.style.setProperty('--cols', String(maze[0].length));
    board.replaceChildren(...maze.flatMap((row, y) => [...row].map((ch, x) => {
      const cell = el('div', { class: `maze-cell ${ch === '#' ? 'wall' : 'path'}` });
      if (ch === 'E') cell.append(el('img', { src: img('symbol-gift'), alt: '' }));
      if (pos.x === x && pos.y === y) cell.append(el('img', { class: 'maze-hero', src: img('avatar-lutin'), alt: '' }));
      return cell;
    })));
    counter.textContent = `Labyrinthe ${level + 1} sur ${MAZES.length}`;
  };
  const move = (dir) => {
    if (finished || locked) return;
    const result = game.move(dir);
    draw();
    if (result === 'wall') return say(msg, 'Aïe, un mur ! Essaie une autre direction.');
    say(msg, '');
    if (result !== 'won') return;
    if (level < MAZES.length - 1) {
      locked = true; say(msg, 'Bravo, tu as trouvé la sortie ! Un labyrinthe plus grand t’attend.', true);
      timers.push(setTimeout(() => { level += 1; game = createMazeGame(MAZES[level]); locked = false; say(msg, ''); draw(); }, 1200));
      return;
    }
    finished = true; say(msg, 'Bravo, tu as traversé tous les labyrinthes !', true);
    timers.push(setTimeout(() => done({ afterReward: (card) => {
      card.classList.add('party');
      const choice = el('div');
      card.append(choice);
      askQuit(choice, () => { choice.replaceChildren(el('p', { class: 'muted' }, 'Super, on continue !')); });
    } }), 900));
  };
  const onKey = (e) => { const a = ARROWS.find((x) => x.key === e.key); if (a) { e.preventDefault(); move(a.dir); } };
  document.addEventListener('keydown', onKey);
  const pad = el('div', { class: 'maze-pad' }, ARROWS.map((a) => el('button', {
    type: 'button', class: `maze-btn maze-${a.dir}`, 'aria-label': a.label, onclick: () => move(a.dir) }, el('span', { 'aria-hidden': 'true' }, a.glyph))));
  draw();
  root.append(
    el('p', { class: 'intro' }, 'Le lutin des archives s’est perdu entre les rayonnages ! Touche les flèches pour le guider jusqu’au cadeau. Il y a trois labyrinthes, de plus en plus grands.'),
    counter, board, pad,
    el('button', { type: 'button', class: 'btn', onclick: () => { if (finished || locked) return; game.restart(); say(msg, ''); draw(); } }, 'Revenir au départ'),
    msg);
  return () => { document.removeEventListener('keydown', onKey); timers.forEach(clearTimeout); };
}
