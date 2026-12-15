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
    'Des pas de bottes résonnent dans les coulisses de la scène à 21 h 35. Ce sont les mêmes bottes que celles du lutin technicien et de Pompon.',
    'À 21 h 35, le veilleur croise le lutin technicien devant la salle des serveurs. La lampe verte est allumée derrière la porte.',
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
// o = la piste s'arrête. Cinq pistes partent de lieux qu'on ne nomme pas (lettres A à E). Trois arrivent à la porte, mais une seule
// passe par la flaque de peinture de la scène (marks) : c'est celle du coupable, et elle part de la scène des lutins.
export const TRAIL = {
  grid: ['>>>v...v', '...v.>>v', '.>vv...v', '.^<>>v.v', 'v....v<<', 'v....v..', '>>>v.v..', '...o.X..'],
  starts: { A: { x: 5, y: 1 }, B: { x: 0, y: 4 }, C: { x: 0, y: 0 }, D: { x: 1, y: 2 }, E: { x: 7, y: 0 } },
  marks: [{ x: 3, y: 2 }],
  answer: 'C',
  place: 'La scène des lutins',
};

// Johan : la berceuse que Pompon fredonne (7 notes), à rejouer sur le clavier.
export const LULLABY = ['E', 'G', 'A', 'G', 'E', 'D', 'C'];

// Charly : attraper les cadeaux fantômes qui flottent sur la scène ; le dernier révèle le dessin du drapeau (le cadeau).
export const GHOSTS = { count: 5 };
export const FLAG_SYMBOL = 'gift';
