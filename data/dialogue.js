// Message du Père Noël, sur l'écran commun, juste après le petit film. Une bulle = une phrase courte, dite par sa voix.
// `prop` : l'image montrée à côté de la bulle (dessinée dans js/ui/dialogue.js), pour ceux qui ne savent pas lire.
// `audio` : le fichier de la voix. S'il manque ou ne peut pas être lu, le texte s'écrit tout seul, sans voix.
// `voice` : quand chaque bout de phrase est dit dans ce fichier, [début, fin, texte] en secondes ; texte vide = rire ou soupir.
//   Les bouts mis à la suite redonnent exactement `text`. Si tu changes une phrase, il faut donc aussi refaire son audio.
// `at` : quand apparaissent (ou disparaissent) les éléments de l'image, en secondes.
// Ne rien révéler ici : ni le nom des suspects, ni les vrais symboles du chapitre 1.
export const SANTA_NAME = 'Le Père Noël';
const voice = (who, n) => `assets/audio/${who}-${String(n).padStart(2, '0')}.mp3`;
export const SANTA_LINES = [
  { text: 'Ho ho ho ! Bonsoir, détectives ! Vous m’entendez ?', prop: null, audio: voice('santa', 1),
    voice: [[0.52, 1.6, 'Ho ho ho !'], [2.1, 3.7, 'Bonsoir, détectives !'], [4.2, 4.9, 'Vous m’entendez ?']] },
  { text: 'J’ai un gros problème… Vos 7 cadeaux ont disparu !', prop: 'gifts', audio: voice('santa', 2),
    voice: [[0.12, 0.71, ''], [0.98, 2.56, 'J’ai un gros problème…'], [3.27, 4.38, 'Vos 7 cadeaux'], [4.65, 5.66, 'ont disparu !']],
    at: [3.3, 3.6, 3.9, 4.2, 4.5, 4.8, 5.1] },
  { text: 'Au Pôle Nord, un grand livre dit où va chaque cadeau : c’est le registre.', prop: 'registry', audio: voice('santa', 3),
    voice: [[0.12, 0.8, 'Au Pôle Nord,'], [1.11, 3.87, 'un grand livre dit où va chaque cadeau :'], [4.36, 5.51, 'c’est le registre.']] },
  { text: 'Quelqu’un y a touché. Et je crois que c’est un de mes lutins…', prop: 'elf', audio: voice('santa', 4),
    voice: [[0.3, 1.48, 'Quelqu’un y a touché.'], [2.18, 4.3, 'Et je crois que c’est un de mes lutins…']] },
  { text: 'Trouvez le coupable, et vous retrouverez vos cadeaux !', prop: 'search', audio: voice('santa', 5),
    voice: [[0.32, 1.45, 'Trouvez le coupable,'], [1.63, 3.25, 'et vous retrouverez vos cadeaux !']] },
  { text: 'Chacun de vous a sa mission, sur son téléphone ou sa tablette.', prop: 'phone', audio: voice('santa', 6),
    voice: [[0.14, 1.7, 'Chacun de vous a sa mission,'], [1.98, 3.78, 'sur son téléphone ou sa tablette.']] },
  { text: 'Quand vous trouvez un symbole ou un code, dites-le à voix haute, puis tapez-le ici, sur la télé.', prop: 'tv', audio: voice('santa', 7),
    voice: [[0.13, 1.97, 'Quand vous trouvez un symbole ou un code,'], [2.26, 3.48, 'dites-le à voix haute,'], [3.84, 5.82, 'puis tapez-le ici, sur la télé.']],
    at: [3.9, 4.4, 4.9] },
  { text: 'Bloqués ? Demandez un indice, ou aidez-vous.', prop: 'hint', audio: voice('santa', 8),
    voice: [[0.12, 0.73, 'Bloqués ?'], [1.04, 1.6, ''], [1.72, 3.05, 'Demandez un indice,'], [3.22, 3.98, 'ou aidez-vous.']] },
  { text: 'D’abord, il faut ouvrir le registre. Il me faut 5 symboles : un par détective !', prop: 'symbols', audio: voice('santa', 9),
    voice: [[0.13, 0.68, 'D’abord,'], [0.97, 2.66, 'il faut ouvrir le registre.'], [3.15, 4.68, 'Il me faut 5 symboles :'], [5.05, 6.18, 'un par détective !']],
    at: [3.2, 3.5, 3.8, 4.1, 4.4] },
  { text: 'Charly, Lou, Terry, Céline, Johan… j’ai besoin de vous. Scannez votre code !', prop: 'names', audio: voice('santa', 10),
    voice: [[0.15, 0.79, 'Charly,'], [1.1, 1.53, 'Lou,'], [1.94, 2.4, 'Terry,'], [2.65, 3.31, 'Céline,'], [3.52, 4.2, 'Johan…'],
      [4.65, 5.81, 'j’ai besoin de vous.'], [6.28, 7.59, 'Scannez votre code !'], [7.81, 9.22, '']],
    at: [0.1, 1.05, 1.9, 2.6, 3.5] },
];

// Aveux de Pompon (chapitre 6), juste après la bonne accusation. Aucune cachette ici : elles arrivent avec les dernières énigmes.
export const POMPON_NAME = 'Pompon';
export const POMPON_LINES = [
  { text: 'Hi hi hi ! Bon, OK… vous m’avez eu. C’est moi, Pompon !', prop: null, audio: voice('pompon', 1),
    voice: [[1.4, 2.9, 'Hi hi hi !'], [3.02, 3.65, 'Bon, OK…'], [3.7, 4.65, 'vous m’avez eu.'], [4.89, 6.01, 'C’est moi, Pompon !']] },
  { text: 'Je vous avais dit que je dormais, à 21 h 35. Bah non ! J’étais caché derrière la scène.', prop: 'clock', audio: voice('pompon', 2),
    voice: [[0.15, 1.49, 'Je vous avais dit que je dormais,'], [1.81, 3.03, 'à 21 h 35.'], [3.29, 3.64, ''], [3.69, 4.39, 'Bah non !'], [4.56, 6.09, 'J’étais caché derrière la scène.']] },
  { text: 'Avec mes grosses bottes, en plus… et je chantonnais ! Pour être discret, c’est raté.', prop: 'boots', audio: voice('pompon', 3),
    voice: [[0.2, 2.22, 'Avec mes grosses bottes, en plus…'], [2.49, 3.34, 'et je chantonnais !'], [3.68, 5.3, 'Pour être discret, c’est raté.']] },
  { text: 'Je voulais juste vous faire une surprise.', prop: null, audio: voice('pompon', 4),
    voice: [[0.15, 1.9, 'Je voulais juste vous faire une surprise.']] },
  { text: 'Alors j’ai écrit n’importe quoi dans le grand livre du Père Noël… Oups !', prop: 'mess', audio: voice('pompon', 5),
    voice: [[0.15, 3.02, 'Alors j’ai écrit n’importe quoi dans le grand livre du Père Noël…'], [3.38, 3.82, 'Oups !']] },
  { text: 'Mais vos cadeaux, je les ai toujours ! Ils sont cachés dans la maison.', prop: 'found', audio: voice('pompon', 6),
    voice: [[0.15, 1.68, 'Mais vos cadeaux, je les ai toujours !'], [1.91, 3.08, 'Ils sont cachés dans la maison.']],
    at: [0, 0.25, 0.5, 0.75, 1.0] },
  { text: 'Un pour chacun… et deux en plus, pour me faire pardonner !', prop: 'two', audio: voice('pompon', 7),
    voice: [[0.12, 0.83, 'Un pour chacun…'], [1.09, 3.27, 'et deux en plus, pour me faire pardonner !']],
    at: [1.1, 1.6] },
  { text: 'Terry, Céline, Johan… les vôtres, va falloir les mériter ! J’ai préparé une petite épreuve pour chacun.', prop: 'finalists', audio: voice('pompon', 8),
    voice: [[0.15, 0.58, 'Terry,'], [0.7, 1.25, 'Céline,'], [1.35, 1.85, 'Johan…'], [2.05, 2.6, 'les vôtres,'], [2.7, 3.9, 'va falloir les mériter !'], [4.12, 6.15, 'J’ai préparé une petite épreuve pour chacun.']],
    at: [0.15, 0.7, 1.35] },
  { text: 'Et quand vous aurez tout retrouvé… je vous ouvre mon atelier secret !', prop: 'door', audio: voice('pompon', 9),
    voice: [[0.14, 1.6, 'Et quand vous aurez tout retrouvé…'], [1.89, 3.73, 'je vous ouvre mon atelier secret !'], [3.89, 4.33, '']] },
];
