// Message du Père Noël, sur l'écran commun, juste après le petit film. Une bulle = une phrase courte, dite par sa voix.
// `prop` : l'image montrée à côté de la bulle (dessinée dans js/ui/dialogue.js), pour ceux qui ne savent pas lire.
// `audio` : le fichier de la voix. S'il manque ou ne peut pas être lu, le texte s'écrit tout seul, sans voix.
// `voice` : quand chaque bout de phrase est dit dans ce fichier, [début, fin, texte] en secondes ; texte vide = rire ou soupir.
//   Les bouts mis à la suite redonnent exactement `text`. Si tu changes une phrase, il faut donc aussi refaire son audio.
// `at` : quand apparaissent (ou disparaissent) les éléments de l'image, en secondes.
// Ne rien révéler ici : ni le nom des suspects, ni les vrais symboles du chapitre 1.
export const SANTA_NAME = 'Le Père Noël';
const clip = (n) => `assets/audio/santa-${String(n).padStart(2, '0')}.mp3`;
export const SANTA_LINES = [
  { text: 'Ho ho ho ! Bonsoir, détectives ! Vous m’entendez ?', prop: null, audio: clip(1),
    voice: [[0.52, 1.6, 'Ho ho ho !'], [2.1, 3.7, 'Bonsoir, détectives !'], [4.2, 4.9, 'Vous m’entendez ?']] },
  { text: 'J’ai un gros problème… Vos 7 cadeaux ont disparu !', prop: 'gifts', audio: clip(2),
    voice: [[0.12, 0.71, ''], [0.98, 2.56, 'J’ai un gros problème…'], [3.27, 4.38, 'Vos 7 cadeaux'], [4.65, 5.66, 'ont disparu !']],
    at: [3.3, 3.6, 3.9, 4.2, 4.5, 4.8, 5.1] },
  { text: 'Au Pôle Nord, un grand livre dit où va chaque cadeau : c’est le registre.', prop: 'registry', audio: clip(3),
    voice: [[0.12, 0.8, 'Au Pôle Nord,'], [1.11, 3.87, 'un grand livre dit où va chaque cadeau :'], [4.36, 5.51, 'c’est le registre.']] },
  { text: 'Quelqu’un y a touché. Et je crois que c’est un de mes lutins…', prop: 'elf', audio: clip(4),
    voice: [[0.3, 1.48, 'Quelqu’un y a touché.'], [2.18, 4.3, 'Et je crois que c’est un de mes lutins…']] },
  { text: 'Trouvez le coupable, et vous retrouverez vos cadeaux !', prop: 'search', audio: clip(5),
    voice: [[0.32, 1.45, 'Trouvez le coupable,'], [1.63, 3.25, 'et vous retrouverez vos cadeaux !']] },
  { text: 'Chacun de vous a sa mission, sur son téléphone ou sa tablette.', prop: 'phone', audio: clip(6),
    voice: [[0.14, 1.7, 'Chacun de vous a sa mission,'], [1.98, 3.78, 'sur son téléphone ou sa tablette.']] },
  { text: 'Quand vous trouvez un symbole ou un code, dites-le à voix haute, puis tapez-le ici, sur la télé.', prop: 'tv', audio: clip(7),
    voice: [[0.13, 1.97, 'Quand vous trouvez un symbole ou un code,'], [2.26, 3.48, 'dites-le à voix haute,'], [3.84, 5.82, 'puis tapez-le ici, sur la télé.']],
    at: [3.9, 4.4, 4.9] },
  { text: 'Bloqués ? Demandez un indice, ou aidez-vous.', prop: 'hint', audio: clip(8),
    voice: [[0.12, 0.73, 'Bloqués ?'], [1.04, 1.6, ''], [1.72, 3.05, 'Demandez un indice,'], [3.22, 3.98, 'ou aidez-vous.']] },
  { text: 'D’abord, il faut ouvrir le registre. Il me faut 5 symboles : un par détective !', prop: 'symbols', audio: clip(9),
    voice: [[0.13, 0.68, 'D’abord,'], [0.97, 2.66, 'il faut ouvrir le registre.'], [3.15, 4.68, 'Il me faut 5 symboles :'], [5.05, 6.18, 'un par détective !']],
    at: [3.2, 3.5, 3.8, 4.1, 4.4] },
  { text: 'Charly, Lou, Terry, Céline, Johan… j’ai besoin de vous. Scannez votre code !', prop: 'names', audio: clip(10),
    voice: [[0.15, 0.79, 'Charly,'], [1.1, 1.53, 'Lou,'], [1.94, 2.4, 'Terry,'], [2.65, 3.31, 'Céline,'], [3.52, 4.2, 'Johan…'],
      [4.65, 5.81, 'j’ai besoin de vous.'], [6.28, 7.59, 'Scannez votre code !'], [7.81, 9.22, '']],
    at: [0.1, 1.05, 1.9, 2.6, 3.5] },
];
