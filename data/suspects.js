// Les cinq lutins suspects (Pompon est le coupable) et les preuves qui en écartent.
export const SUSPECTS = [
  { id: 'sauveteur', label: 'Noisette, le lutin sauveteur', place: 'la brigade de sauvetage' },
  { id: 'popstar', label: 'Cannelle, la lutine popstar', place: 'le studio pop' },
  { id: 'technicien', label: 'Boulon, le lutin technicien', place: 'la salle des serveurs' },
  { id: 'coiffeur', label: 'Papillote, le lutin coiffeur', place: 'le salon des rennes' },
  { id: 'pompon', label: 'Pompon, le lutin apprenti', place: 'la scène des lutins' },
];
export const EVIDENCES = [
  { id: 'alibi22h', clears: ['sauveteur', 'coiffeur'] },
  { id: 'studio', clears: ['popstar'] },
  // Les empreintes ne décident rien : technicien et Pompon portent les mêmes bottes (duel jusqu'au chapitre 6).
  { id: 'empreintes', clears: [], marks: ['technicien', 'pompon'] },
  // Le planning montre des allées et venues autour du technicien et de Pompon, sans trancher non plus.
  { id: 'planning', clears: [], marks: ['technicien', 'pompon'] },
  // Chapitre 5 : cinq pistes qui pointent vers Pompon. Le technicien n'est écarté qu'à l'accusation (chapitre 6).
  // Chapitre 6 : à l'accusation, les joueurs désignent Pompon, ce qui écarte le technicien.
  { id: 'accusation', clears: ['technicien'] },
  ...['horloge', 'menteur', 'botte', 'symbole', 'melodie'].map((id) => ({ id, clears: [], marks: ['pompon'] })),
];
