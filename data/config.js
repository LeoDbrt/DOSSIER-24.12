// Réglages du jeu, modifiables par Léo.
import { PROOF_CODES } from './ch5.js';
export const HINTS = { firstAfterMs: 120000, stepMs: 120000, levels: 3 };
export const EXIT_CODE = '2412';
export const CODE_ORDER = ['charly', 'lou', 'terry', 'celine', 'johan'];
export const MODIFICATION_HOUR = 22;
// Code des alibis du chapitre 2 : Céline reçoit le 1er chiffre, Johan le 2e, chacun quand il a réussi.
export const ALIBI_CODE = '58';
// Chapitre 3 : Lou reçoit le code des empreintes ; Terry, Céline et Johan reçoivent chacun un chiffre du code du planning.
export const PRINTS_CODE = '906';
export const PLANNING_CODE = '729';
// Chapitre 3 : à la fin du jeu des traces de pas, le téléphone de Charly (ou de Terry) affiche ce code. Le taper sur l'écran commun
// affiche à tout le monde le message de la botte. C'est une annonce : elle ne bloque pas le chapitre.
export const BOOT_CODE = '350';
// Preuves à saisir sur l'écran commun : identifiant -> réponses acceptées.
export const PROOFS = { alibi22h: [ALIBI_CODE], studio: ['417'], empreintes: [PRINTS_CODE], planning: [PLANNING_CODE],
  ...Object.fromEntries(Object.entries(PROOF_CODES).map(([id, code]) => [id, [code]])) };
// Preuves demandées à la TV pendant chaque chapitre : le chapitre suivant s'ouvre quand elles sont toutes trouvées.
export const CHAPTER_PROOFS = { 2: ['alibi22h', 'studio'], 3: ['empreintes', 'planning'], 5: Object.keys(PROOF_CODES) };
// Porte du sous-sol : le QR code collé dessus ouvre l'atelier secret seulement avec ce code.
// Il s'affichera sur l'écran commun à la fin de l'enquête (chapitre 6) ; il est aussi dans la page admin.
export const CAVE_CODE = '3607';
// Chapitre 6 : chaque énigme finale donne un code à 3 chiffres. Le taper sur l'écran commun, une fois le cadeau retrouvé,
// le marque ; avec les trois, l'écran commun affiche CAVE_CODE (le code de la porte du sous-sol).
export const FINAL_CODES = { terry: '741', celine: '268', johan: '593' };
