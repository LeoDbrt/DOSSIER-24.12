// Chapitre 3, « Les traces » : contenu des énigmes et du matériel à imprimer. Tout se règle ici.

// ---- Où cacher l'enveloppe. Léo choisit la pièce ici ; l'énigme s'affiche à la TV sans la nommer.
export const ENVELOPE_ROOM = 'entree'; // identifiants possibles : salon, cuisine, entree, salle, bureau
export const ROOMS = {
  salon: { label: 'le salon', keyword: 'salon',
    riddle: 'Là où toute la famille se serre sur le canapé pour regarder des histoires, un lutin a glissé une enveloppe. Cherchez là où les coussins sont les plus moelleux.' },
  cuisine: { label: 'la cuisine', keyword: 'cuisine',
    riddle: 'Ici, le chocolat chaud mijote et le frigo ronronne toute la nuit. L’enveloppe se cache là où l’on trouve les bonnes odeurs.' },
  entree: { label: 'l’entrée', keyword: 'entrée',
    riddle: 'C’est la première pièce que l’on voit en arrivant, là où les manteaux dorment sur leur cintre et où les chaussures attendent en rang. L’enveloppe y guette les visiteurs.' },
  salle: { label: 'la salle à manger', keyword: 'manger',
    riddle: 'Là où l’on s’assoit autour de la grande table pour le réveillon, une enveloppe attend, glissée entre les assiettes.' },
  bureau: { label: 'le bureau', keyword: 'bureau',
    riddle: 'Entre les stylos, les papiers et l’ordinateur qui ronronne, le lutin a glissé son enveloppe. Cherchez là où l’on travaille.' },
};

// ---- Traces de pas (Charly). Six empreintes de lutin montent dans la neige ; seule la prochaine brille, on les touche dans
// l'ordre et une botte apparaît au bout. Centres en % du cadre (largeur, hauteur), de la première à la dernière.
export const TRAIL = { prints: [[24, 86], [60, 76], [30, 60], [66, 45], [34, 31], [62, 17]] };
// Où Léo cache la vraie botte (avec la bande de Johan). L'écran ne nomme jamais la pièce : un adulte accompagne Charly.
export const BOOT_ROOM = 'salon';
// Annonce sur la télé quand le code de la botte est tapé : le message apparaît en grand avec un jingle (les notes de data/notes.js,
// jouées `repeat` fois), reste showMs millisecondes, puis rétrécit jusqu'à sa place habituelle.
export const BOOT_ALERT = { showMs: 8000, notes: ['C', 'E', 'G', 'A', 'G', 'A'], repeat: 2 };
// Le message de la botte : sur le téléphone de Charly, sur celui de Terry s'il le remplace, et sur la télé une fois le code tapé.
export const BOOT_NEWS = 'La botte du lutin cache une bande de papier du planning. Cherche cette botte dans la maison, prends la bande et donne-la à Johan.';

// ---- Empreintes (Lou). L'empreinte du lutin et les 5 cartes « dessous de botte » de l'enveloppe.
// Deux lutins portent exactement ces bottes ; chaque autre carte diffère par un seul détail.
export const SOLE_TARGET = { toe: 'round', studs: 3, notch: 'left', band: true };
export const SOLES = {
  technicien: { ...SOLE_TARGET },
  pompon: { ...SOLE_TARGET },
  sauveteur: { ...SOLE_TARGET, toe: 'pointed' },
  popstar: { ...SOLE_TARGET, studs: 4 },
  coiffeur: { ...SOLE_TARGET, notch: 'right' },
};

// ---- Planning déchiré (Terry, Céline, Johan). Chaque bande relie des événements par des écarts de temps.
// kind 'at' : heure précise. kind 'shift' : heure de `to` = heure de `from` + minutes. `given` : écrit sur la page du joueur.
// `events` est dans l'ordre d'affichage (volontairement mélangé) ; `order` est la bonne chronologie.
export const TIMELINES = {
  terry: {
    mark: 'snowflake',
    place: 'la salle des serveurs',
    events: [
      { id: 'mod', label: 'Le registre est modifié' },
      { id: 'keyBack', label: 'Le passe-partout est rapporté' },
      { id: 'keyOut', label: 'Quelqu’un emprunte le passe-partout des serveurs' },
      { id: 'door', label: 'La porte du local est verrouillée' },
      { id: 'lamp', label: 'La lampe verte s’allume dans le local' },
    ],
    order: ['keyOut', 'lamp', 'mod', 'door', 'keyBack'],
    clues: [
      { kind: 'at', event: 'mod', at: '22:00', given: true, text: 'Le registre est modifié à 22 h.' },
      { kind: 'shift', from: 'keyOut', to: 'mod', minutes: 40, text: 'Le passe-partout est sorti 40 minutes avant la modification.' },
      { kind: 'shift', from: 'keyOut', to: 'lamp', minutes: 10, text: 'La lampe verte s’allume 10 minutes après la sortie du passe-partout.' },
      { kind: 'shift', from: 'mod', to: 'keyBack', minutes: 25, text: 'Le passe-partout est rapporté 25 minutes après la modification.' },
      { kind: 'shift', from: 'keyBack', to: 'door', minutes: -5, text: 'La porte est verrouillée 5 minutes avant le retour du passe-partout.' },
    ],
  },
  celine: {
    mark: 'tree',
    place: 'l’écurie des rennes',
    events: [
      { id: 'runaway', label: 'Un renne s’échappe dans la cour' },
      { id: 'brush', label: 'Comète passe au brushing' },
      { id: 'scissors', label: 'Les ciseaux dorés commencent à claquer dans l’écurie' },
      { id: 'prints', label: 'Des traces de bottes apparaissent dans la neige, devant l’écurie' },
    ],
    order: ['scissors', 'prints', 'brush', 'runaway'],
    clues: [
      { kind: 'at', event: 'scissors', at: '21:45', given: true, text: 'Les ciseaux dorés claquent déjà à 21 h 45.' },
      { kind: 'shift', from: 'scissors', to: 'brush', minutes: 30, text: 'Le brushing de Comète commence une demi-heure après les premiers claquements de ciseaux.' },
      { kind: 'shift', from: 'prints', to: 'brush', minutes: 20, text: 'Les traces de bottes sont apparues 20 minutes avant le brushing.' },
      { kind: 'shift', from: 'brush', to: 'runaway', minutes: 15, text: 'Le renne s’échappe un quart d’heure après le début du brushing.' },
    ],
  },
  johan: {
    mark: 'gift',
    place: 'la scène des lutins',
    events: [
      { id: 'lights', label: 'Les projecteurs s’éteignent' },
      { id: 'rehearsal', label: 'La répétition générale s’achève' },
      { id: 'steps', label: 'Des pas de bottes résonnent dans les coulisses' },
      { id: 'curtain', label: 'Le rideau de la scène est tiré' },
    ],
    order: ['rehearsal', 'curtain', 'steps', 'lights'],
    clues: [
      { kind: 'at', event: 'rehearsal', at: '21:00', given: true, text: 'La répétition générale s’achève à 21 h.' },
      { kind: 'shift', from: 'rehearsal', to: 'curtain', minutes: 20, text: 'Le rideau est tiré 20 minutes après la fin de la répétition.' },
      { kind: 'shift', from: 'rehearsal', to: 'lights', minutes: 45, text: 'Les projecteurs s’éteignent trois quarts d’heure après la fin de la répétition.' },
      { kind: 'shift', from: 'steps', to: 'lights', minutes: 10, text: 'Les pas de bottes sont entendus 10 minutes avant l’extinction des projecteurs.' },
    ],
  },
};

// Les 3 bandes utiles viennent des chronologies ci-dessus (lignes non données sur la page) ; les 3 autres sont du décor.
export const DECOY_STRIPS = [
  { id: 's-lune', mark: 'moon', lines: ['18 h : les rennes reçoivent leur avoine.', '19 h : le Père Noël vérifie la liste des cadeaux.'] },
  { id: 's-moufle', mark: 'mitten', lines: ['20 h : concert de Cannelle, la lutine popstar.', '20 h 30 : thé chaud pour tous les lutins.'] },
  { id: 's-bougie', mark: 'candle', lines: ['23 h : le veilleur souffle les bougies de l’atelier.', 'Minuit : sieste du Père Noël.'] },
];
const useful = (player, id) => ({ id, mark: TIMELINES[player].mark, player, place: TIMELINES[player].place,
  lines: TIMELINES[player].clues.filter((c) => !c.given).map((c) => c.text) });
// Ordre d'impression : on mélange les bandes utiles et les bandes de décor. La bande de Johan va dans la botte.
export const STRIPS = [
  useful('terry', 's-terry'), DECOY_STRIPS[0], useful('celine', 's-celine'), DECOY_STRIPS[1],
  { ...useful('johan', 's-johan'), inBoot: true }, DECOY_STRIPS[2],
];
