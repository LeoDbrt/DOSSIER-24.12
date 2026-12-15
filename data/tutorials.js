// Tuto animé de Charly (3 ans, ne lit pas) : une main montre un exemple qui réussit, puis un exemple qui rate. Aucun texte.
// Une scène : items = les images affichées (identifiants de symbol-*), taps = les images que la main touche dans l'ordre
// (-1 = la main touche à côté, dans le vide ; seulement pour les fantômes), outcome = 'ok' (les images sautent, coche verte) ou 'ko' (elles tremblent, croix rouge).
// Les exemples utilisent d'autres images que la vraie mission, pour ne rien donner de la réponse.
export const TUTORIALS = {
  // Toucher les deux images identiques (la vraie mission n'a ni cloche, ni sapin, ni flocon).
  'ch1-charly': { layout: 'grid', scenes: [
    { items: ['bell', 'tree', 'snowflake', 'bell'], taps: [0, 3], outcome: 'ok' },
    { items: ['bell', 'tree', 'snowflake', 'bell'], taps: [1, 2], outcome: 'ko' },
  ] },
  // Amener l'image à sa grande ombre : cloche (réussi) ou traîneau (raté), jamais le sapin de la vraie mission.
  'ch2-charly': { layout: 'shadow', scenes: [
    { shadow: 'bell', items: ['sled', 'bell', 'moon'], taps: [1], outcome: 'ok' },
    { shadow: 'bell', items: ['sled', 'bell', 'moon'], taps: [0], outcome: 'ko' },
  ] },
  // Traces de pas : seule l'empreinte qui brille se touche, dans l'ordre, jusqu'à une cloche (la vraie mission finit sur la botte).
  // points = centres des empreintes en % du cadre. L'exemple raté touche une empreinte qui ne brille pas encore.
  'ch3-charly': { layout: 'steps', scenes: [
    { items: ['print', 'print', 'print'], points: [[30, 80], [62, 56], [36, 30]], reveal: 'bell', taps: [0, 1, 2], outcome: 'ok' },
    { items: ['print', 'print', 'print'], points: [[30, 80], [62, 56], [36, 30]], reveal: 'bell', taps: [2], outcome: 'ko' },
  ] },
  // Trouver toutes les images d'un même dessin cachées parmi les autres (le sapin pour l'exemple, l'étoile pour de vrai).
  'ch4-assistant': { layout: 'grid', scenes: [
    { items: ['snowflake', 'tree', 'gift', 'tree', 'snowflake', 'tree'], taps: [1, 3, 5], outcome: 'ok' },
    { items: ['snowflake', 'tree', 'gift', 'tree', 'snowflake', 'tree'], taps: [0], outcome: 'ko' },
  ] },
  // Attraper les cadeaux fantômes qui flottent : toucher un fantôme le fait éclater, toucher à côté ne fait rien.
  'ch5-charly': { layout: 'ghosts', scenes: [
    { items: ['bell', 'bell'], taps: [0], outcome: 'ok' },
    { items: ['bell', 'bell'], taps: [-1], outcome: 'ko' },
  ] },
};
