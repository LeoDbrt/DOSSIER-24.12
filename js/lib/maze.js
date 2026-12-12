// Labyrinthe de Lou : une grille de textes ('#' mur, '.' chemin, 'S' départ, 'E' sortie).
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function find(maze, ch) {
  for (let y = 0; y < maze.length; y += 1) { const x = maze[y].indexOf(ch); if (x >= 0) return { x, y }; }
  return null;
}
const open = (maze, x, y) => maze[y] !== undefined && maze[y][x] !== undefined && maze[y][x] !== '#';

// Plus court chemin (nombre de pas) du départ à la sortie, ou null s'il n'y en a pas.
export function solveMaze(maze) {
  const start = find(maze, 'S'); const end = find(maze, 'E');
  if (!start || !end) return null;
  const dist = new Map([[`${start.x},${start.y}`, 0]]);
  const queue = [start];
  while (queue.length) {
    const { x, y } = queue.shift();
    if (x === end.x && y === end.y) return dist.get(`${x},${y}`);
    for (const [dx, dy] of Object.values(DIRS)) {
      const key = `${x + dx},${y + dy}`;
      if (open(maze, x + dx, y + dy) && !dist.has(key)) { dist.set(key, dist.get(`${x},${y}`) + 1); queue.push({ x: x + dx, y: y + dy }); }
    }
  }
  return null;
}

// move(direction) renvoie 'moved', 'wall' (le lutin ne bouge pas) ou 'won' (arrivé à la sortie).
export function createMazeGame(maze) {
  const start = find(maze, 'S'); const end = find(maze, 'E');
  let pos = { ...start }; let steps = 0;
  const won = () => pos.x === end.x && pos.y === end.y;
  return {
    pos: () => ({ ...pos }),
    steps: () => steps,
    won,
    restart() { pos = { ...start }; steps = 0; },
    move(direction) {
      if (won()) return 'won';
      const [dx, dy] = DIRS[direction];
      if (!open(maze, pos.x + dx, pos.y + dy)) return 'wall';
      pos = { x: pos.x + dx, y: pos.y + dy }; steps += 1;
      return won() ? 'won' : 'moved';
    },
  };
}
