// Réglages du jeu, modifiables par Léo.
export const HINTS = { firstAfterMs: 120000, stepMs: 120000, levels: 3 };
export const EXIT_CODE = '2412';
export const CODE_ORDER = ['charly', 'lou', 'terry', 'celine', 'johan'];
export const MODIFICATION_HOUR = 22;
// Code des alibis du chapitre 2 : Céline reçoit le 1er chiffre, Johan le 2e, chacun quand il a réussi.
export const ALIBI_CODE = '58';
// Chapitre 3 : Lou reçoit le code des empreintes ; Terry, Céline et Johan reçoivent chacun un chiffre du code du planning.
export const PRINTS_CODE = '906';
export const PLANNING_CODE = '729';
// Preuves à saisir sur l'écran commun : identifiant -> réponses acceptées.
// (Les autres preuves sont ajoutées avec les chapitres 5 et 6.)
export const PROOFS = { alibi22h: [ALIBI_CODE], studio: ['417'], empreintes: [PRINTS_CODE], planning: [PLANNING_CODE] };
// Preuves demandées à la TV pendant chaque chapitre : le chapitre suivant s'ouvre quand elles sont toutes trouvées.
export const CHAPTER_PROOFS = { 2: ['alibi22h', 'studio'], 3: ['empreintes', 'planning'] };
// Porte du sous-sol : le QR code collé dessus ouvre l'atelier secret seulement avec ce code.
// Il s'affichera sur l'écran commun à la fin de l'enquête (chapitre 6) ; il est aussi dans la page admin.
export const CAVE_CODE = '3607';
