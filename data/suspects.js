// Les cinq lutins suspects (Pompon est le coupable) et les preuves qui en écartent.
export const SUSPECTS = [
  { id: 'sauveteur', label: 'Le lutin sauveteur', place: 'la brigade de sauvetage' },
  { id: 'popstar', label: 'La lutine popstar', place: 'le studio pop' },
  { id: 'technicien', label: 'Le lutin technicien', place: 'la salle des serveurs' },
  { id: 'coiffeur', label: 'Le lutin coiffeur', place: 'le salon des rennes' },
  { id: 'pompon', label: 'Pompon, le lutin apprenti', place: 'la scène des lutins' },
];
export const EVIDENCES = [
  { id: 'alibi22h', clears: ['sauveteur', 'coiffeur'] },
  { id: 'studio', clears: ['popstar'] },
  { id: 'empreintes', clears: ['technicien'] },
  { id: 'melodie', clears: [] },
];
