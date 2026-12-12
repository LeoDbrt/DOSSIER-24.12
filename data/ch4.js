// Chapitre 4 : les archives. Un chiffre chacun (Charly 5, Lou 6, Terry 4, Céline 3, Johan 1) : le code final est 56431.

// Lou donne ce mot aux autres pour ouvrir leurs dossiers (le code de l'organisateur ouvre aussi, si Lou a quitté le jeu).
export const CODE_WORD = 'ARCHIVES';

// Terry : l'exemple de l'aide-mémoire n'a rien à voir avec la réponse (décalage 3, pas 7).
export const CAESAR_EXAMPLE = { shift: 3, plain: 'CHAT', cipher: 'FKDW' };

// Céline : quatre rennes, quatre soins, un soin par renne. Son chiffre est celui du soin du premier renne.
export const SOIN_DIGIT = { masque: 1, brushing: 2, massage: 3, vernis: 4 };
export const GRID = {
  rows: ['Comète', 'Éclair', 'Flocon', 'Givre'],
  cols: ['masque', 'brushing', 'massage', 'vernis'],
  colLabels: { masque: 'Masque', brushing: 'Brushing', massage: 'Massage', vernis: 'Vernis' },
  clues: [
    { kind: 'not', row: 'Comète', col: 'masque', text: 'Comète ne veut pas de masque.' },
    { kind: 'either', row: 'Éclair', cols: ['masque', 'massage'], text: 'Éclair hésite entre le masque et le massage.' },
    { kind: 'notAny', row: 'Flocon', cols: ['masque', 'brushing'], text: 'Flocon ne veut ni masque ni brushing.' },
    { kind: 'colNotAny', col: 'brushing', rows: ['Comète', 'Flocon'], text: 'Ni Comète ni Flocon ne prennent le brushing.' },
    { kind: 'colNotAny', col: 'massage', rows: ['Flocon', 'Givre'], text: 'Ni Flocon ni Givre ne prennent le massage.' },
  ],
  solution: { Comète: 'massage', Éclair: 'masque', Flocon: 'vernis', Givre: 'brushing' },
};

// Johan : une mélodie de Noël très connue (domaine public) coupée en 4 extraits, dans l'ordre de la mélodie.
export const MELODY_PARTS = [
  { id: 'p1', notes: ['E', 'E', 'E', 'E', 'E', 'E'] },
  { id: 'p2', notes: ['E', 'G', 'C', 'D', 'E'] },
  { id: 'p3', notes: ['F', 'F', 'F', 'F', 'F', 'E', 'E', 'E'] },
  { id: 'p4', notes: ['E', 'E', 'D', 'D', 'E', 'D', 'G'] },
];
// Les extraits sont présentés dans le désordre (numéros 1 à 4) ; EXTRACT_ORDER donne le bon ordre.
export const EXTRACTS = [
  { id: 'x1', label: 'Extrait 1', notes: MELODY_PARTS[2].notes },
  { id: 'x2', label: 'Extrait 2', notes: MELODY_PARTS[0].notes },
  { id: 'x3', label: 'Extrait 3', notes: MELODY_PARTS[3].notes },
  { id: 'x4', label: 'Extrait 4', notes: MELODY_PARTS[1].notes },
];
export const EXTRACT_ORDER = ['x2', 'x4', 'x1', 'x3'];

// Charly (ou Terry s'il a quitté) : retrouver les étoiles cachées parmi les images.
export const ASSISTANT = {
  target: 'star', count: 3,
  grid: ['candle', 'star', 'sled', 'moon', 'star', 'mitten', 'candy', 'bell', 'star'],
};

// Lou : trois labyrinthes de plus en plus grands (# mur, . chemin, S départ du lutin, E sortie).
export const MAZES = [
  ['#######', '#S#...#', '#.#.#.#', '#...#.#', '#.#.#.#', '#.#.#E#', '#######'],
  ['#########', '#S#.....#', '#.#.###.#', '#.#.#.#.#', '#.#.#.#.#', '#...#...#', '#####.###', '#......E#', '#########'],
  ['###########', '#S..#...#.#', '###.#.#.#.#', '#.#.#.#...#', '#.#.#.###.#', '#.#...#.#.#', '#.#####.#.#', '#...#.....#', '#.#.#.#####', '#.#......E#', '###########'],
];
