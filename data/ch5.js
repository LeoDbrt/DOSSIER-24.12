// Chapitre 5, « Les cadeaux fantômes » : chaque détective visite un lieu de la carte du Pôle Nord et en rapporte une preuve.
// Chaque mission donne un code à 3 chiffres, à saisir à l'écran commun. Tout se règle ici.
export const PROOF_CODES = { horloge: '482', menteur: '715', botte: '236', symbole: '958', melodie: '163' };

// Terry : le petit programme du lecteur de badge de la porte des coulisses. Il calcule l'heure d'ouverture en minutes depuis minuit.
// Boucle de 1 à `loops` : si i est pair on ajoute `evenAdd`, sinon `oddAdd`. Résultat attendu : 1260 + 5 + 10 + 5 + 10 + 5 = 1295, soit 21 h 35.
export const BADGE = { start: 1260, loops: 5, evenAdd: 10, oddAdd: 5 };
export function badgeResult({ start, loops, evenAdd, oddAdd } = BADGE) {
  let t = start;
  for (let i = 1; i <= loops; i += 1) t += i % 2 === 0 ? evenAdd : oddAdd;
  return t;
}

export const programText = ({ start, loops, evenAdd, oddAdd } = BADGE) => [
  `t = ${start}`,
  `pour i de 1 à ${loops} :`,
  '    si i % 2 == 0 :',
  `        t = t + ${evenAdd}`,
  '    sinon :',
  `        t = t + ${oddAdd}`,
  'afficher(t)'].join('\n');


// Céline : des faits relevés dans les registres, cinq déclarations de lutins. Une seule est démentie par les faits.
export const LIAR = {
  facts: [
    'Des pas de bottes résonnent dans les coulisses de la scène à 21 h 35. Ce sont les mêmes bottes que celles de Boulon, le lutin technicien, et de Pompon.',
    'À 21 h 35, le veilleur croise Boulon, le lutin technicien, devant la salle des serveurs. La lampe verte est allumée derrière la porte.',
    'À 22 h, la brigade de sauvetage et le salon des rennes ont des alibis solides, et le studio pop a prouvé son innocence.',
  ],
  statements: [
    { who: 'sauveteur', text: 'Je suis resté à la brigade de sauvetage toute la soirée.', lie: false },
    { who: 'popstar', text: 'J’ai enregistré au studio pop jusqu’à 22 h.', lie: false },
    { who: 'technicien', text: 'À 21 h 35, j’étais dans la salle des serveurs.', lie: false },
    { who: 'coiffeur', text: 'J’ai brossé les rennes dans l’écurie toute la soirée.', lie: false },
    { who: 'pompon', text: 'À 21 h 35, j’étais dans mon lit, je dormais déjà.', lie: true },
  ],
};

// Lou : la piste de bottes. Chaque empreinte pointe vers la suivante (> < ^ v). X = la porte de la salle des serveurs,
// o = la piste s'arrête. Une seule des quatre pistes arrive à la porte : celle qui part de la scène des lutins.
// Le bon départ n'est volontairement pas en haut à gauche (on commence d'instinct par là) : il est tout en bas à droite.
export const TRAIL = {
  grid: ['v.......', 'vX<<.>v.', '>>v^.^<.', '..v^<<..', '..o<.^..', '.>>^.^<<', '.......^', '.......^'],
  starts: { brigade: { x: 0, y: 0 }, studio: { x: 5, y: 1 }, ecurie: { x: 1, y: 5 }, scene: { x: 7, y: 7 } },
  labels: { scene: 'La scène des lutins', brigade: 'La brigade de sauvetage', studio: 'Le studio pop', ecurie: 'L’écurie des rennes' },
  short: { scene: 'Scène', brigade: 'Brigade', studio: 'Studio', ecurie: 'Écurie' },
  answer: 'scene',
};

// Johan : la berceuse que Pompon fredonne (7 notes), à rejouer sur le clavier.
export const LULLABY = ['E', 'G', 'A', 'G', 'E', 'D', 'C'];

// Charly : attraper les cadeaux fantômes qui flottent sur la scène.
export const GHOSTS = { count: 5 };
