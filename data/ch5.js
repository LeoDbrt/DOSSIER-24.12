// Chapitre 5, « Les cadeaux fantômes » : chaque détective visite un lieu de la carte du Pôle Nord et en rapporte une preuve.
// Chaque mission donne un code à 3 chiffres, à saisir à l'écran commun. Tout se règle ici.
export const PROOF_CODES = { horloge: '482', menteur: '715', botte: '236', symbole: '958', melodie: '163' };

// Terry : l'horloge de la porte des coulisses s'est arrêtée, elle affiche l'heure en binaire.
export const HORLOGE = { hours: '10101', minutes: '100011' };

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
// o = la piste s'arrête. Une seule des quatre pistes arrive à la porte : celle qui part de la scène des lutins.
export const TRAIL = {
  grid: ['>>v..v', '..v..v', '.o>>vv', 'v^<<vv', '>>>^vv', '.^..Xo'],
  starts: { scene: { x: 0, y: 0 }, brigade: { x: 5, y: 0 }, studio: { x: 0, y: 3 }, ecurie: { x: 1, y: 5 } },
  labels: { scene: 'La scène des lutins', brigade: 'La brigade de sauvetage', studio: 'Le studio pop', ecurie: 'L’écurie des rennes' },
  answer: 'scene',
};

// Johan : la berceuse que Pompon fredonne (7 notes), à rejouer sur le clavier.
export const LULLABY = ['E', 'G', 'A', 'G', 'E', 'D', 'C'];

// Charly : le symbole peint sur le drapeau de la scène.
export const FLAG_SYMBOL = 'gift';
