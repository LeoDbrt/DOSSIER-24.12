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

// Les trois énigmes finales.
//  - Terry : un terminal simulé (données dans data/ch6-terminal.js), cadeau dans sa chambre.
//  - Céline : un Mastermind de flacons (MASTERMIND ci-dessous) puis la buée d'un miroir, cadeau dans la salle de bain.
//  - Johan : remettre des parties de chanson dans l'ordre (clues : t = type d'indice, voir js/lib/sequence.js), cadeau dans la salle de bain.
// Chaque indice d'ordre, seul, laisse plusieurs ordres possibles : il faut les croiser (un test le vérifie).
export const FINALS = {
  terry: {
    title: 'Le terminal de Pompon',
    intro: 'Pompon t’a ouvert un accès à son ordinateur du Pôle Nord. Quelque part dans ses fichiers se trouve le message qui indique où est caché ton cadeau. Tape tes commandes dans le terminal, puis valide chacune avec Entrée.',
    hints: ['Dans un terminal : « ls » liste le contenu du dossier, « cd nom » entre dans un dossier, « cat nom » lit un fichier, « pwd » dit où tu es. Commence par lire LISEZMOI.txt.',
      '« cd /atelier » te mène directement à l’atelier : le / du début veut dire « depuis la racine de l’ordinateur ». « cd .. » remonte d’un dossier. Cherche la saison de Noël, puis le mois.',
      'Les fichiers dont le nom commence par un point sont cachés : « ls -a » les montre. Le message est dans /atelier/hiver/decembre, lis-le avec « cat ».'],
    hideout: { image: 'scene-hideout-terry', text: 'Ton cadeau est caché dans ta chambre. Regarde bien l’image : c’est là qu’il t’attend.' },
  },
  celine: {
    title: 'Le placard de Pompon',
    intro: 'Le placard de la salle de bain de Pompon est verrouillé par une combinaison de 4 flacons, tous différents, à choisir parmi 6. Après chaque essai, Pompon te dit combien de flacons sont bien placés et combien sont dans la combinaison mais mal placés. Trouve-la en 10 essais.',
    hints: ['Commence par un essai avec quatre flacons différents. Ensuite, change seulement un ou deux flacons à la fois pour voir ce qui bouge dans la réponse.',
      'La combinaison utilise 4 flacons sur 6, donc chaque essai contient toujours au moins 2 bons flacons (bien ou mal placés). Cherche à repérer les 2 flacons qui ne servent pas.',
      'Quand tu connais les 4 bons flacons, il ne reste qu’à les ranger : échange deux flacons et regarde si le nombre de bien placés monte ou descend.'],
    hideout: { image: 'scene-hideout-celine', text: 'Ton cadeau est caché dans la salle de bain. Regarde bien l’image : c’est là qu’il t’attend.' },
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
    hideout: { image: 'scene-hideout-johan', text: 'Ton cadeau est caché dans la salle de bain. Regarde bien l’image : c’est là qu’il t’attend.' },
  },
};

// Mastermind de Céline : 4 flacons différents parmi 6, 10 essais. La combinaison est tirée au hasard à chaque partie.
// ab = abréviation écrite sur le flacon (pour ne pas se fier qu'à la couleur).
export const MASTERMIND = {
  size: 4,
  maxTries: 10,
  products: [
    { id: 'shampoing', label: 'Shampoing', ab: 'Sh', color: '#2e9e5b', ink: '#ffffff' },
    { id: 'savon', label: 'Savon', ab: 'Sa', color: '#f2c94c', ink: '#1a1a1a' },
    { id: 'dentifrice', label: 'Dentifrice', ab: 'De', color: '#3b82d6', ink: '#ffffff' },
    { id: 'gel', label: 'Gel douche', ab: 'Ge', color: '#ef8a2b', ink: '#1a1a1a' },
    { id: 'creme', label: 'Crème', ab: 'Cr', color: '#e86aa6', ink: '#1a1a1a' },
    { id: 'apres', label: 'Après-shampoing', ab: 'Ap', color: '#8e5bd0', ink: '#ffffff' },
  ],
  mirror: 'Le placard s’ouvre ! Derrière la porte, un miroir plein de buée. Essuie-le du doigt pour voir ce qu’il cache.',
  lost: 'Pompon a remélangé tous les flacons. Une nouvelle combinaison t’attend : recommence !',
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
