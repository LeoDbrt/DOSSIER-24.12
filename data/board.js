// Tableau d'enquête de l'écran commun : ce qui s'affiche une fois découvert (jamais avant).
import { SUSPECTS, EVIDENCES } from './suspects.js';
import { CODE_ORDER } from './config.js';

const SYMBOL_LABELS = { star: 'Étoile', bell: 'Cloche', snowflake: 'Flocon', tree: 'Sapin', gift: 'Cadeau' };

export const BOARD_SECTIONS = [
  { id: 'symbols', title: 'Symboles du registre',
    items: Object.entries(SYMBOL_LABELS).map(([s, label]) => ({ id: `sym-${s}`, label, image: `symbol-${s}` })) },
  { id: 'evidence', title: 'Preuves',
    items: EVIDENCES.map((e) => ({ id: e.id, label: { alibi22h: 'Alibis de 22 h', studio: 'Dossier du studio pop',
      empreintes: 'Empreintes', planning: 'Planning de la nuit', horloge: 'Horloge des coulisses',
      menteur: 'Déclarations', botte: 'Piste de bottes', symbole: 'Cadeaux fantômes', melodie: 'Berceuse', accusation: 'Accusation' }[e.id] ?? e.id })) },
  { id: 'suspects', title: 'Suspects', opensWith: 'suspects-open',
    items: SUSPECTS.map((s) => ({ id: s.id, label: s.label })) },
  { id: 'code', title: 'Code secret',
    items: CODE_ORDER.map((p, i) => ({ id: `digit-${i + 1}`, label: `Chiffre ${i + 1}` })) },
  { id: 'gifts', title: 'Cadeaux retrouvés',
    items: ['charly', 'lou', 'terry', 'celine', 'johan', 'bonus-1', 'bonus-2'].map((g) => ({ id: `gift-${g}`, label: 'Cadeau retrouvé' })) },
];
