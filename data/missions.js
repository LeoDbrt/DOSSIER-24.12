// Contenu des missions. draft: true = texte ou média pas encore prêt (bloque release-check).
// Les missions des chapitres 5 et 6 sont ajoutées dans leurs tâches.
import { ALIBI_CODE, PRINTS_CODE, PLANNING_CODE, BOOT_CODE, FINAL_CODES } from './config.js';
import { SOLE_TARGET, TIMELINES, BOOT_NEWS } from './ch3.js';
import { CODE_WORD } from './ch4.js';
import { PROOF_CODES, GHOSTS } from './ch5.js';
import { FINALS } from './ch6.js';

// Le jeu de chaque énigme finale : terminal simulé, Mastermind de flacons, jeu de Nim.
const FINAL_KIND = { terry: 'terminal', celine: 'mastermind', johan: 'nim' };

// Charly ne lit pas et n'a pas de voix : son aide, c'est le tuto animé (l'ampoule le relance).
const TUTO = [{ tuto: true }];

export const MISSIONS = [
  // ---- Chapitre 1 : les badges (un symbole chacun)
  { id: 'ch1-charly', chapter: 1, player: 'charly', kind: 'pairs', symbol: 'star', answers: [],
    hints: TUTO },
  { id: 'ch1-lou', chapter: 1, player: 'lou', kind: 'glyphs', symbol: 'bell',
    // Clé : signe -> lettre. Le message s'affiche de gauche à droite mais se lit de droite à gauche (E H C O L C -> CLOCHE).
    key: { 'g-circle': 'C', 'g-ring': 'L', 'g-square': 'O', 'g-triangle': 'H', 'g-diamond': 'E',
           'g-pentagon': 'S', 'g-hexagon': 'N', 'g-cross': 'R', 'g-pie': 'A' },
    message: ['g-diamond', 'g-triangle', 'g-circle', 'g-square', 'g-ring', 'g-circle'], answers: ['cloche'],
    hints: [{ text: 'Cherche chaque signe du message dans la clé, un par un, et note la lettre.' },
            { text: 'Les lutins écrivent à l’envers : lis le message de la droite vers la gauche.' },
            { text: 'De gauche à droite, tu trouves E H C O L C. Lis ces lettres à l’envers : un mot qui sonne !' }] },
  { id: 'ch1-terry', chapter: 1, player: 'terry', kind: 'binary', symbol: 'snowflake',
    bytes: '01001110 01000101 01001001 01000111 01000101', answers: ['neige'],
    hints: [{ text: 'Chaque groupe de 8 chiffres est un nombre : additionne 128, 64, 32… là où il y a un 1.' },
            { text: 'Le premier groupe vaut 78. Cherche 78 dans la table ASCII.' },
            { text: 'Le mot commence par N.' }] },
  { id: 'ch1-celine', chapter: 1, player: 'celine', kind: 'inconsistencies', symbol: 'tree',
    // La lettre contient exactement 3 phrases qui contredisent la fiche, chacune par déduction (lieu, calcul, heure).
    // Les phrases `trap` sont justes mais ressemblent à des erreurs.
    sheet: ['Il habite au Pôle Nord.',
            'Il a neuf rennes en tout, Rudolph compris.',
            'Il distribue les cadeaux entre minuit et six heures, dans la nuit du 24 au 25 décembre.',
            'Il a une barbe blanche et un manteau rouge.',
            'Il écrit toujours à la plume, avec de l’encre.',
            'Ses lutins fabriquent les jouets toute l’année.'],
    letter: [{ id: 'l1', text: 'Je vous écris depuis mon chalet, où les manchots viennent me saluer chaque matin.', wrong: true, contradicts: 0 },
             { id: 'l2', text: 'Mes deux rangées de quatre rennes sont harnachées, et Rudolph attend en tête.', wrong: false, trap: true },
             { id: 'l3', text: 'Mes lutins n’ont pas pris un seul jour de congé depuis janvier.', wrong: false, trap: true },
             { id: 'l4', text: 'Pour ce soir, j’ai attelé deux rangées de trois rennes, avec Rudolph en tête.', wrong: true, contradicts: 1 },
             { id: 'l5', text: 'Excusez mon écriture : ma plume a laissé des taches d’encre violette.', wrong: false },
             { id: 'l6', text: 'Si vous guettez, je glisserai vos cadeaux sous le sapin vers sept heures du matin.', wrong: true, contradicts: 2 },
             { id: 'l7', text: 'Je commence ma tournée à minuit pile et je la termine vers trois heures.', wrong: false, trap: true },
             { id: 'l8', text: 'Ma barbe est toute givrée, mais mon manteau rouge est prêt.', wrong: false },
             { id: 'l9', text: 'Mon chalet est tout en haut du monde, là où la boussole ne sait plus choisir son nord.', wrong: false, trap: true },
             { id: 'l10', text: 'Merci de laisser une assiette de biscuits près de la cheminée.', wrong: false }],
    answers: [],
    hints: [{ text: 'Pour chaque phrase, demande-toi si elle est compatible avec la fiche, pas si elle utilise les mêmes mots.' },
            { text: 'Une erreur concerne un lieu (quels animaux vivent où ?), une autre un calcul, une autre une heure.' },
            { text: 'Les trois phrases fausses sont les numéros 1, 4 et 6.' }] },
  { id: 'ch1-johan', chapter: 1, player: 'johan', kind: 'noteWord', symbol: 'gift',
    // Chaque note est une lettre (A à G) : B A G A G E. Johan compare chaque note au clavier de référence.
    notes: ['B', 'A', 'G', 'A', 'G', 'E'], answers: ['bagage'],
    hints: [{ text: 'Écoute les notes une par une, et cherche sur le clavier de référence celle qui sonne pareil.' },
            { text: 'Chaque note est une lettre : A est le la, B est le si, C est le do, et ainsi de suite jusqu’à G.' },
            { text: 'Le mot est un objet qu’on emporte en voyage, et il commence par la lettre B.' }] },

  // ---- Chapitre 2 : le registre qui bugue (preuves : alibi22h, studio)
  { id: 'ch2-charly', chapter: 2, player: 'charly', kind: 'shadow', choices: ['tree', 'gift', 'candle'], correct: 'gift',
    rewardImage: 'scene-hideout-charly', rewardText: 'Ton cadeau est à l’étage. Va le chercher avec un adulte !', answers: [],
    hints: TUTO },
  { id: 'ch2-lou', chapter: 2, player: 'lou', kind: 'rhythm', length: 8, answers: [],
    rewardText: 'Code du studio : 417. Dis-le à l’écran commun.',
    hints: [{ text: 'Regarde les pastilles qui s’allument et chante leur son dans ta tête.' },
            { text: 'Apprends la suite par petits groupes de 2 ou 3 notes.' },
            { text: 'Tu peux toucher Écouter autant de fois que tu veux avant de répondre.' }] },
  { id: 'ch2-terry', chapter: 2, player: 'terry', kind: 'glitch', clockLateHours: 2,
    note: 'Note du technicien : depuis la panne, l’horloge du registre retarde de 2 heures.',
    // Une seule ligne compte : MODIFICATION faite à la main (pas SYSTEME) et réussie. 0x14 = 20, plus 2 h = 22.
    lines: ['0x11 h 30 | SYS#TEME | SAUVE§GARDE | O%K',
            '0x12 h 12 | LUT@IN-07 | LEC&TURE | O$K',
            '0x13 h 00 | SY%STEME | MODIFI#CATION | O§K',
            '0x13 h 47 | LUT&IN-03 | CONNE@XION | ECH$EC',
            '0x14 h 04 | LU#TIN-12 | MODIFI%CATION | O&K',
            '0x15 h 16 | LUT§IN-05 | MODIF@ICATION | EC$HEC',
            '0x15 h 38 | LU%TIN-07 | LEC#TURE | O@K',
            '0x16 h 00 | SYS&TEME | VERROU$ILLAGE | O§K'],
    answers: ['22'],
    rewardText: 'La modification a eu lieu à 22 h. Transmets cette heure à Céline et Johan, ils en ont besoin !',
    hints: [{ text: 'Toutes les lignes « modification » ne comptent pas : regarde qui agit et si cela a réussi.' },
            { text: 'Un nombre qui commence par 0x est écrit en base 16.' },
            { text: 'Avant de valider, relis la note du technicien.' }] },
  // Céline et Johan : les témoins entendus par l'un parlent des lutins de l'autre.
  // from / to / witness décrivent la vérité (ce que les témoins permettent de confirmer).
  { id: 'ch2-celine', chapter: 2, player: 'celine', partner: 'johan', kind: 'alibis', hourAnswers: ['22'],
    testimonies: [
      { id: 'sauveteur', name: 'Noisette, le lutin sauveteur', text: 'Aux 9 coups de l’horloge, j’ai mis mon casque rouge et je suis parti en mission pour deux heures.', from: 21, to: 23, witness: true },
      { id: 'popstar', name: 'Cannelle, la lutine popstar', text: 'Après mon concert, j’ai répété très tard avec mon pianiste.', from: 20, to: 21, witness: true },
      { id: 'technicien', name: 'Boulon, le lutin technicien', text: 'J’ai réparé le serveur toute la soirée, à la lumière de ma lampe verte.', from: 18, to: 24, witness: false }],
    witnesses: [
      { about: 'coiffeur', name: 'Le palefrenier', text: 'À 21 h 45, des ciseaux dorés claquaient déjà dans l’écurie. Leur propriétaire est reparti avec moi à 23 h.' },
      { about: 'pompon', name: 'La voisine', text: 'J’ai vu Pompon sortir de la répétition à 21 h. Ensuite, j’ai dormi.' }],
    answers: [],
    rewardText: `Noisette, le lutin sauveteur, est écarté. Ton chiffre : ${ALIBI_CODE[0]} (le premier). Johan a le second : tapez les deux à l’écran commun.`,
    hints: [{ text: 'Cherchez ensemble quel témoin parle de quel lutin : un détail les relie.' },
            { text: 'Pour chaque lutin, notez de quelle heure à quelle heure un témoin était avec lui.' },
            { text: 'Demandez-vous si le témoin a vraiment vu le lutin au moment de la modification.' }] },
  { id: 'ch2-johan', chapter: 2, player: 'johan', partner: 'celine', kind: 'alibis', hourAnswers: ['22'],
    testimonies: [
      { id: 'coiffeur', name: 'Papillote, le lutin coiffeur', text: 'Une demi-heure après les 9 coups, j’ai sorti mes ciseaux dorés pour coiffer les rennes.', from: 21.5, to: 23, witness: true },
      { id: 'pompon', name: 'Pompon, le lutin apprenti', text: 'Après la répétition, je suis allé me coucher.', from: 21, to: 24, witness: false }],
    witnesses: [
      { about: 'popstar', name: 'Le pianiste', text: 'Nous avons commencé à 20 h. Au bout d’une heure, je suis rentré chez moi.' },
      { about: 'technicien', name: 'Le veilleur', text: 'Pendant ma ronde de 22 h, j’ai vu une lumière verte sous la porte des serveurs. Je ne suis pas entré.' },
      { about: 'sauveteur', name: 'La cheffe des secours', text: 'Départ pour le lac gelé à 21 h, avec le renne Comète et un lutin au casque rouge. Retour tous ensemble à 23 h.' }],
    answers: [],
    rewardText: `Papillote, le lutin coiffeur, est écarté. Ton chiffre : ${ALIBI_CODE[1]} (le second). Céline a le premier : tapez les deux à l’écran commun.`,
    hints: [{ text: 'Cherchez ensemble quel témoin parle de quel lutin : un détail les relie.' },
            { text: 'Pour chaque lutin, notez de quelle heure à quelle heure un témoin était avec lui.' },
            { text: 'Demandez-vous si le témoin a vraiment vu le lutin au moment de la modification.' }] },

  // ---- Chapitre 3 : les traces (preuves : empreintes, planning)
  { id: 'ch3-charly', chapter: 3, player: 'charly', kind: 'steps', rewardImage: 'scene-boot', rewardText: BOOT_NEWS, tvCode: BOOT_CODE, answers: [],
    hints: TUTO },
  { id: 'ch3-lou', chapter: 3, player: 'lou', kind: 'footprints', target: SOLE_TARGET,
    suspects: ['sauveteur', 'popstar', 'technicien', 'coiffeur', 'pompon'], correct: ['technicien', 'pompon'], answers: [],
    rewardText: `Preuve des empreintes : deux lutins portent ces bottes. Code : ${PRINTS_CODE}. Dis-le à l’écran commun.`,
    hints: [{ text: 'Compare l’empreinte avec chaque carte de l’enveloppe, détail par détail : la pointe, les points, la bande, l’entaille.' },
            { text: 'Trois cartes ressemblent beaucoup à l’empreinte mais il leur manque ou il leur change un détail.' },
            { text: 'Deux cartes sont exactement pareilles que l’empreinte. Retourne-les : le lutin est dessiné au dos.' }] },
  ...['terry', 'celine', 'johan'].map((who, i) => {
    const clues = TIMELINES[who].clues.filter((c) => !c.given).map((c) => c.text);
    return { id: `ch3-${who}`, chapter: 3, player: who, kind: 'chrono', timeline: who, answers: [],
      rewardText: `Ton chiffre : ${PLANNING_CODE[i]} (${['le premier', 'le deuxième', 'le troisième'][i]}). Les deux autres détectives ont les autres chiffres : tapez les trois à l’écran commun.`,
      hints: [{ text: 'Ton point de départ est écrit sur ta page. Chaque ligne de ta bande relie deux événements par un écart de temps : calcule l’heure de chacun.' },
              { text: `Voici les deux premières lignes de ta bande. ${clues.slice(0, 2).join(' ')}` },
              { text: `Voici la suite de ta bande. ${clues.slice(2).join(' ')}` }] };
  }),
  // Si Charly a quitté le jeu, Terry fait la même mission avec la même image (sa page l'explique).
  { id: 'ch3-terry-botte', chapter: 3, player: 'terry', substituteFor: 'charly', kind: 'steps', rewardImage: 'scene-boot', rewardText: BOOT_NEWS, tvCode: BOOT_CODE, answers: [],
    hints: [{ text: 'Une seule empreinte brille à la fois : touche-la, puis la suivante apparaît en doré.' },
            { text: 'Les empreintes montent de la neige vers le haut de l’écran. Toucher une empreinte qui ne brille pas ne sert à rien.' },
            { text: 'Au bout des six empreintes, une botte de lutin apparaît. Retrouve la même dans la maison : elle cache une bande de papier.' }] },

  // ---- Chapitre 4 : les archives (un chiffre chacun, code final 56431)
  // Les dossiers de Terry, Céline et Johan s'ouvrent avec le mot-code que Lou gagne (ou avec le code de l'organisateur).
  { id: 'ch4-terry', chapter: 4, player: 'terry', kind: 'caesar', digitFor: 'terry', digit: 4, unlockWord: CODE_WORD, unlockFrom: 'lou',
    cipher: 'XBHAYL', knownCipher: 'UVLS', knownPlain: 'NOEL', shift: 7, answers: ['quatre', '4'],
    hints: [{ text: 'Un mot du dossier est déjà chiffré : compare-le à l’original.' },
            { text: 'NOEL devient UVLS : de combien de lettres a-t-on avancé ?' },
            { text: 'Recule de 7 lettres pour chaque lettre du message.' }] },
  { id: 'ch4-celine', chapter: 4, player: 'celine', kind: 'grid', digitFor: 'celine', digit: 3, unlockWord: CODE_WORD, unlockFrom: 'lou', answers: [],
    hints: [{ text: 'Commence par le renne pour qui il ne reste qu’un seul soin possible : Flocon.' },
            { text: 'Flocon ne peut recevoir que le vernis. Ce soin est pris : regarde ce qu’il reste pour Comète.' },
            { text: 'Comète a le massage, Givre n’a pas le masque : il lui reste le brushing, et Éclair a le masque.' }] },
  { id: 'ch4-johan', chapter: 4, player: 'johan', kind: 'ordering', digitFor: 'johan', digit: 1, unlockWord: CODE_WORD, unlockFrom: 'lou', answers: [],
    hints: [{ text: 'C’est un chant de Noël très connu, avec des clochettes de traîneau. Fredonne-le pour retrouver l’enchaînement.' },
            { text: 'Le tout premier extrait répète six fois la même note. Le dernier finit en montant vers le sol.' },
            { text: 'L’ordre est : extrait 2 (la même note répétée), extrait 4 (qui monte vers le do), extrait 1 (la note fa répétée), extrait 3.' }] },
  { id: 'ch4-lou', chapter: 4, player: 'lou', kind: 'maze', digitFor: 'lou', digit: 6, answers: [],
    rewardText: `Le mot-code est « ${CODE_WORD} ». Dis-le à Terry, Céline et Johan : il ouvre leurs dossiers.`,
    giftImage: 'scene-hideout-lou', giftText: 'Ton cadeau t’attend à l’étage. Va le chercher avec un adulte !',
    hints: [{ text: 'Touche les flèches pour faire avancer le lutin, une case à la fois. Les murs sont les cases foncées.' },
            { text: 'Si tu bloques dans un cul-de-sac, reviens en arrière jusqu’au dernier carrefour et essaie l’autre chemin.' },
            { text: 'Cherche la sortie avec le cadeau : suis des yeux le chemin avec ton doigt avant de jouer.' }] },
  { id: 'ch4-assistant', chapter: 4, player: 'charly', kind: 'assistant', digitFor: 'charly', digit: 5, answers: [], digitSymbol: 'star',
    hints: TUTO },
  // Si Charly a quitté le jeu, Terry fait la même mission avec le même chiffre (débloquée par l'organisateur).
  { id: 'ch4-terry-assistant', chapter: 4, player: 'terry', substituteFor: 'charly', kind: 'assistant', digitFor: 'charly', digit: 5, answers: [], digitSymbol: 'star',
    hints: [{ text: 'Regarde bien toutes les images, une par une.' },
            { text: 'Les étoiles sont les images jaunes à cinq branches.' },
            { text: 'Il y en a exactement trois : une en haut, une au milieu, une en bas de la grille.' }] },
  // ---- Chapitre 5 : les cadeaux fantômes (cinq visites de la carte, une preuve chacune, code à 3 chiffres pour la TV)
  { id: 'ch5-charly', chapter: 5, player: 'charly', kind: 'ghosts', count: GHOSTS.count, answers: [],
    rewardText: `Tous les cadeaux fantômes sont attrapés ! Montre ton écran à un grand : il dit le code ${PROOF_CODES.symbole} à l’écran commun.`,
    hints: TUTO },
  { id: 'ch5-terry', chapter: 5, player: 'terry', kind: 'horloge', answers: ['21h35', '2135'],
    rewardText: `Preuve de l’horloge : la porte des coulisses s’est ouverte à 21 h 35. Code : ${PROOF_CODES.horloge}. Dis-le à l’écran commun.`,
    hints: [{ text: 'Déroule le programme à la main : note la valeur de t après chaque passage dans la boucle (i = 1, 2, 3, 4, 5).' },
            { text: 'i % 2 est le reste de la division de i par 2 : il vaut 0 pour i pair. Les passages impairs ajoutent 5, les pairs ajoutent 10.' },
            { text: 't vaut 1260 + 5 + 10 + 5 + 10 + 5 = 1295 minutes depuis minuit. Entre ce nombre dans le convertisseur pour obtenir l’heure.' }] },
  { id: 'ch5-celine', chapter: 5, player: 'celine', kind: 'liar', answers: [],
    rewardText: `Preuve des déclarations : un lutin a menti. Code : ${PROOF_CODES.menteur}. Dis-le à l’écran commun.`,
    hints: [{ text: 'Compare chaque déclaration aux trois faits. Une seule phrase est impossible si les faits sont vrais.' },
            { text: 'Les bottes qui résonnent dans les coulisses sont celles de Boulon ou de Pompon. Où était Boulon à ce moment-là ?' },
            { text: 'Le veilleur a croisé Boulon devant la salle des serveurs. Ce n’est donc pas lui qui marchait dans les coulisses : Pompon ne pouvait pas dormir.' }] },
  { id: 'ch5-lou', chapter: 5, player: 'lou', kind: 'trail', answers: [],
    rewardText: `Preuve de la piste : elle part de la scène des lutins. Code : ${PROOF_CODES.botte}. Dis-le à l’écran commun.`,
    hints: [{ text: 'Pars d’un lieu et suis les flèches, une empreinte après l’autre : où arrive la piste ?' },
            { text: 'Essaie les pistes une par une avec ton doigt. Certaines s’arrêtent sur une case ronde, une autre tourne en rond, et certaines passent à côté de la porte sans y entrer.' },
            { text: 'Une seule piste arrive sur la porte des serveurs. Elle part tout en bas à droite de la carte.' }] },
  { id: 'ch5-johan', chapter: 5, player: 'johan', kind: 'lullaby', answers: [],
    rewardText: `Preuve de la berceuse : c’est celle que Pompon fredonne. Code : ${PROOF_CODES.melodie}. Dis-le à l’écran commun.`,
    hints: [{ text: 'Écoute plusieurs fois la berceuse avant de jouer, et chante-la dans ta tête.' },
            { text: 'La berceuse a 7 notes. Elle monte, puis redescend.' },
            { text: 'Les notes sont : mi, sol, la, sol, mi, ré, do.' }] },

  // ---- Chapitre 6 : le verdict. L'accusation et la conclusion de l'enquête se passent sur l'écran commun ; Terry, Céline et Johan
  // ont chacun une énigme qui mène à la cachette de leur cadeau. Le code à taper à la TV est écrit sur l'étiquette du cadeau (print.html), pas sur le téléphone.
  ...['terry', 'celine', 'johan'].map((who) => ({
    id: `ch6-${who}`, chapter: 6, player: who, kind: FINAL_KIND[who], finalOf: who, answers: [],
    giftImage: FINALS[who].hideout.image, giftText: FINALS[who].hideout.text,
    giftCode: FINAL_CODES[who],
    giftTagNote: 'Sur ton cadeau, une étiquette porte un code à 3 chiffres. Quand tu l’as en main, tape ce code sur l’écran commun (étape « Trois cadeaux à retrouver »).',
    hints: FINALS[who].hints.map((text) => ({ text })) })),
];
