// Chapitre 6, « Le verdict » : accusation, conclusion de l'enquête, trois énigmes finales, atelier secret.
// Tout le texte est ici, modifiable sans toucher au code. Les images des cachettes sont provisoires (voir le matériel).

// Accusation : il ne reste que deux suspects. La TV demande « qui accusez-vous ? ».
export const ACCUSATION = {
  title: 'L’accusation',
  intro: 'Vos cinq preuves du chapitre 5 sont réunies. Il reste deux suspects. Discutez ensemble : qui accusez-vous, et pourquoi ? Dites à voix haute quelle preuve vous convainc, puis désignez le coupable.',
  options: ['technicien', 'pompon'],
  culprit: 'pompon',
  wrong: {
    technicien: 'Pas lui ! À 21 h 35, le veilleur l’a croisé devant la salle des serveurs, pendant que des bottes résonnaient dans les coulisses. Relisez vos preuves.',
  },
};

// Conclusion de l'enquête : une phrase à la fois, lue par le Pôle Nord (pas de voix, pas de musique). Pas de cachette ici.
export const CASE_CLOSED = {
  title: 'Affaire résolue !',
  lineMs: 5500,
  lines: [
    'Le coupable, c’est Pompon, le lutin apprenti !',
    'Il avait menti sur son alibi : à 21 h 35, il ne dormait pas, il était dans les coulisses de la scène.',
    'Ses bottes, la piste de pas partie de la scène des lutins, la berceuse qu’il fredonne : tout menait à lui.',
    'Il préparait une surprise de Noël. À 22 h, en changeant les adresses des cadeaux, il a brouillé tout le registre du Pôle Nord.',
    'Les cadeaux sont cachés dans la maison, protégés par ses défis : un pour chacun, et deux pour toute la famille.',
    'Terry, Céline et Johan ont chacun une dernière mission pour retrouver le leur.',
    'Quand chaque cadeau sera retrouvé, l’atelier secret de Pompon s’ouvrira.',
  ],
};

// Les trois énigmes finales.
//  - Terry : un terminal simulé (données dans data/ch6-terminal.js), cadeau caché à l’étage.
//  - Céline : un Mastermind de flacons (MASTERMIND ci-dessous) puis la buée d'un miroir, cadeau caché à l’étage.
//  - Johan : le jeu des savonnettes (Nim) contre Pompon, cadeau caché à l’étage.
// Le code à 3 chiffres de chaque cadeau n'apparaît PAS sur le téléphone : il est écrit sur l'étiquette collée au cadeau (print.html).
export const FINALS = {
  terry: {
    title: 'Le terminal de Pompon',
    intro: 'Pompon a laissé un compte ouvert à ton nom sur son ordinateur du Pôle Nord. Quelque part dans ses fichiers se trouve le message qui indique où il a caché ton cadeau. Tape tes commandes dans le terminal, puis valide chacune avec Entrée.',
    hints: ['Dans un terminal : « ls » liste le contenu du dossier, « cd nom » entre dans un dossier, « cat nom » lit un fichier, « pwd » dit où tu es. Commence par lire LISEZMOI.txt.',
      '« cd /atelier » te mène directement à l’atelier : le / du début veut dire « depuis la racine de l’ordinateur ». « cd .. » remonte d’un dossier. Cherche la saison de Noël, puis le mois.',
      'Les fichiers dont le nom commence par un point sont cachés : « ls -a » les montre. Le message est dans /atelier/hiver/decembre, lis-le avec « cat ».'],
    hideout: { image: 'scene-hideout-terry', text: 'Ton cadeau est caché à l’étage. Regarde bien la photo : c’est là qu’il t’attend.' },
  },
  celine: {
    title: 'Le placard de Pompon',
    intro: 'Le placard de Pompon est verrouillé par une combinaison de 4 flacons, tous différents, à choisir parmi 6. Après chaque essai, Pompon te dit combien de flacons sont bien placés et combien sont dans la combinaison mais mal placés. Trouve-la en 10 essais.',
    hints: ['Commence par un essai avec quatre flacons différents. Ensuite, change seulement un ou deux flacons à la fois pour voir ce qui bouge dans la réponse.',
      'La combinaison utilise 4 flacons sur 6, donc chaque essai contient toujours au moins 2 bons flacons (bien ou mal placés). Cherche à repérer les 2 flacons qui ne servent pas.',
      'Quand tu connais les 4 bons flacons, il ne reste qu’à les ranger : échange deux flacons et regarde si le nombre de bien placés monte ou descend.'],
    hideout: { image: 'scene-hideout-celine', text: 'Ton cadeau est caché à l’étage. Regarde bien la photo : c’est là qu’il t’attend.' },
  },
  johan: {
    title: 'Le défi des savonnettes',
    intro: 'Pour garder ses cachettes, Pompon te défie : 22 savonnettes sont rangées sur l’étagère de Pompon. À tour de rôle, vous en prenez 1, 2 ou 3 : tu commences. Celui qui prend la dernière savonnette a perdu. Pompon joue très bien, mais il existe une façon de le battre à tous les coups.',
    hints: ['Ne joue pas au hasard : certains nombres de savonnettes restantes sont dangereux pour celui qui doit jouer. Regarde ce qui se passe quand il en reste 1, puis 2, 3 et 4.',
      'S’il reste 1 savonnette à Pompon, il perd. Pour lui en laisser 1, il faut qu’il en reste 5 avant son tour (il en prend 1, 2 ou 3, et tu complètes à 4). Remonte ce raisonnement : 5, 9, 13...',
      'Les nombres à laisser à Pompon sont 1, 5, 9, 13, 17 et 21. Prends donc 1 savonnette au premier coup, puis après chaque coup de Pompon, complète à 4 (il en prend 2, tu en prends 2).'],
    hideout: { image: 'scene-hideout-johan', text: 'Ton cadeau est caché à l’étage. Regarde bien la photo : c’est là qu’il t’attend.' },
  },
};

// Défi de Johan (jeu de Nim) : start savonnettes, on en prend 1 à max par tour, celui qui prend la dernière perd.
// Pompon joue parfaitement ; avec start = 22 le premier joueur peut forcer la victoire en prenant 1 puis en complétant à max + 1.
export const NIM = {
  start: 22,
  max: 3,
  win: 'Bravo ! Il ne reste qu’une savonnette : Pompon est obligé de la prendre. Tu as gagné.',
  lose: 'Tu as pris la dernière savonnette : tu as perdu cette manche. Pompon en remet 22, recommence !',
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
  welcome: 'Voici l’atelier secret de Pompon, là où il préparait ses surprises. Cherchez bien : deux cadeaux vous attendent.',
  gifts: [
    { id: 'bonus-1', image: 'scene-bonus-1', text: 'Premier cadeau pour toute la famille. Regardez bien l’image : il est caché là.' },
    { id: 'bonus-2', image: 'scene-bonus-2', text: 'Deuxième cadeau pour toute la famille. Regardez bien l’image : il est caché là.' },
  ],
  goodbye: 'Joyeux Noël à vous cinq ! Merci d’avoir sauvé les cadeaux.',
};
