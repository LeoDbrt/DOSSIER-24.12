// Chapitre 6, « Le verdict » : accusation, aveu de Pompon, trois énigmes finales, atelier secret.
// Tout le texte est ici, modifiable sans toucher au code. Les images des cachettes sont provisoires (voir le matériel).
import { LULLABY } from './ch5.js';

// Accusation : il ne reste que deux suspects. La TV demande « qui accusez-vous ? ».
export const ACCUSATION = {
  title: 'L’accusation',
  intro: 'Vos cinq preuves du chapitre 5 sont réunies. Il reste deux suspects. Discutez ensemble, puis désignez le coupable.',
  options: ['technicien', 'pompon'],
  culprit: 'pompon',
  wrong: {
    technicien: 'Pas lui ! À 21 h 35, le veilleur l’a croisé devant la salle des serveurs, pendant que des bottes résonnaient dans les coulisses. Regardez les preuves de Pompon.',
  },
};

// Aveu : une phrase à la fois, avec la berceuse de Pompon en fond (des notes, pas de voix). Pas de cachette ici.
export const CONFESSION = {
  title: 'Pompon avoue',
  lineMs: 5500,
  notes: LULLABY,
  lines: [
    'C’est moi… Je suis Pompon, le lutin apprenti.',
    'Je voulais vous faire une grande surprise pour Noël, à tous les cinq.',
    'J’ai voulu changer les adresses des cadeaux dans le registre, et j’ai tout brouillé. Pardon !',
    'Alors j’ai caché les cadeaux : un pour chacun de vous, et deux autres pour toute la famille.',
    'Vous avez cherché, réfléchi, vous vous êtes aidés. Vous avez été de vrais détectives.',
    'Pour me faire pardonner, voici trois dernières énigmes. Chacune mène au cadeau de son détective.',
    'Quand chacun aura trouvé le sien, venez me retrouver dans mon atelier secret.',
  ],
};

// Les trois énigmes finales. clues : t = type d'indice (voir js/lib/sequence.js), text = ce que le joueur lit.
// Chaque indice, seul, laisse plusieurs ordres possibles : il faut les croiser (un test le vérifie).
export const FINALS = {
  terry: {
    title: 'Le niveau secret de Pompon',
    intro: 'Pompon a dessiné un niveau de jeu en six étapes, puis il a mélangé les cartes. Les places vont de 1 à 6 (1 = première étape). Remets les étapes dans l’ordre.',
    items: [
      { id: 'pont', label: 'Le pont de glace' }, { id: 'cle', label: 'La clé dorée' }, { id: 'check', label: 'Le point de sauvegarde' },
      { id: 'boss', label: 'Le boss' }, { id: 'coffre', label: 'Le coffre' }, { id: 'sortie', label: 'La porte de sortie' },
    ],
    clues: [
      { t: 'last', a: 'sortie', text: 'La porte de sortie est la dernière étape (place 6).' },
      { t: 'offset', a: 'pont', b: 'boss', n: 3, text: 'place(boss) = place(pont) + 3' },
      { t: 'offset', a: 'check', b: 'boss', n: 1, text: 'Le point de sauvegarde est juste avant le boss.' },
      { t: 'before', a: 'boss', b: 'coffre', text: 'Le coffre s’ouvre après le combat contre le boss.' },
      { t: 'before', a: 'cle', b: 'check', text: 'On ramasse la clé avant d’atteindre le point de sauvegarde.' },
    ],
    solution: ['pont', 'cle', 'check', 'boss', 'coffre', 'sortie'],
    hints: ['Commence par l’indice qui donne une place exacte : la porte de sortie.',
      'Si place(boss) = place(pont) + 3 et que le point de sauvegarde est juste avant le boss, le pont est en place 1 ou 2. Teste les deux.',
      'Si le pont était en place 2, le boss serait en place 5 et le coffre n’aurait plus de place avant la sortie. Le pont est donc en place 1.'],
    hideout: { image: 'scene-hideout-terry', text: 'Ton cadeau est caché à l’étage, dans le grenier du Père Noël. Regarde bien l’image : c’est là qu’il t’attend.' },
  },
  celine: {
    title: 'Le grand soin des rennes',
    intro: 'Pompon a préparé un grand soin pour les rennes, mais il a perdu l’ordre de ses six étapes. Remets-les dans l’ordre : les indices ne se lisent pas tout seuls, il faut les croiser.',
    items: [
      { id: 'brossage', label: 'Le brossage' }, { id: 'masque', label: 'Le masque' }, { id: 'rincage', label: 'Le rinçage' },
      { id: 'sechage', label: 'Le séchage' }, { id: 'massage', label: 'Le massage' }, { id: 'vernis', label: 'Le vernis des sabots' },
    ],
    clues: [
      { t: 'offset', a: 'brossage', b: 'masque', n: 1, text: 'Le masque est posé juste après le brossage.' },
      { t: 'offset', a: 'masque', b: 'sechage', n: 2, text: 'Entre le masque et le séchage, il y a exactement une étape.' },
      { t: 'before', a: 'sechage', b: 'massage', text: 'On masse les rennes une fois qu’ils sont secs.' },
      { t: 'before', a: 'massage', b: 'vernis', text: 'Le vernis des sabots est posé après le massage.' },
    ],
    solution: ['brossage', 'masque', 'rincage', 'sechage', 'massage', 'vernis'],
    hints: ['Le masque suit directement le brossage : ces deux cartes vont ensemble.',
      'Entre le masque et le séchage, il y a une seule étape. Quelle carte n’a aucun indice qui la concerne ?',
      'L’ordre est : brossage, masque, rinçage, séchage, massage, vernis.'],
    hideout: { image: 'scene-hideout-celine', text: 'Ton cadeau est caché à l’étage, dans le grenier du Père Noël. Regarde bien l’image : c’est là qu’il t’attend.' },
  },
  johan: {
    title: 'La chanson de Pompon',
    intro: 'Pompon a écrit une chanson pour toi, mais ses six parties sont mélangées. Remets-les dans l’ordre, de l’intro à la fin. Chaque indice est un repère : il faut les croiser.',
    items: [
      { id: 'intro', label: 'L’intro' }, { id: 'c1', label: 'Le premier couplet' }, { id: 'r1', label: 'Le premier refrain' },
      { id: 'c2', label: 'Le second couplet' }, { id: 'pont', label: 'Le pont' }, { id: 'rf', label: 'Le dernier refrain' },
    ],
    clues: [
      { t: 'offset', a: 'pont', b: 'rf', n: 1, text: 'Le pont débouche directement sur le dernier refrain.' },
      { t: 'before', a: 'r1', b: 'c2', text: 'Le second couplet n’arrive qu’après le premier refrain.' },
      { t: 'offset', a: 'intro', b: 'r1', n: 2, text: 'Entre l’intro et le premier refrain, il y a exactement une partie.' },
      { t: 'notfirst', a: 'pont', text: 'Le pont n’ouvre jamais la chanson.' },
      { t: 'notnext', a: 'c2', b: 'rf', text: 'Le second couplet n’est pas collé au dernier refrain.' },
    ],
    solution: ['intro', 'c1', 'r1', 'c2', 'pont', 'rf'],
    hints: ['Le pont est suivi directement du dernier refrain : ces deux cartes vont ensemble. Où peut se placer ce duo ?',
      'L’intro et le premier refrain encadrent une seule partie. Une seule carte peut se glisser entre eux sans casser les autres indices.',
      'L’ordre est : intro, premier couplet, premier refrain, second couplet, pont, dernier refrain.'],
    hideout: { image: 'scene-hideout-johan', text: 'Ton cadeau est caché à l’étage, dans le grenier du Père Noël. Regarde bien l’image : c’est là qu’il t’attend.' },
  },
};

// Écran final : les deux cadeaux bonus, partagés. Les cachettes (images) sont provisoires.
export const CAVE = {
  title: 'L’atelier secret de Pompon',
  welcome: 'Bienvenue dans mon atelier secret ! C’est ici que je prépare mes plus belles surprises. Cherchez bien : deux cadeaux vous attendent.',
  gifts: [
    { id: 'bonus-1', image: 'scene-bonus-1', text: 'Premier cadeau pour toute la famille. Regardez bien l’image : il est caché là.' },
    { id: 'bonus-2', image: 'scene-bonus-2', text: 'Deuxième cadeau pour toute la famille. Regardez bien l’image : il est caché là.' },
  ],
  goodbye: 'Joyeux Noël à vous cinq ! Merci d’avoir sauvé les cadeaux.',
};
