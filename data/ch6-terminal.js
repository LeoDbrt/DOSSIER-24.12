// Le terminal de Pompon (énigme finale de Terry) : l'ordinateur du lutin, avec ses dossiers et ses fichiers.
// Tout le texte est ici, modifiable sans toucher au code. Un nom qui commence par un point est un fichier ou un dossier caché.
//
//   /atelier/plan.txt          le plan de rangement (les rennes classent par saison)
//   /atelier/hiver/decembre/   24.txt, 25.txt et .message_de_pompon.txt (caché : il faut « ls -a »)
//
// Parcours attendu : LISEZMOI.txt -> cd /atelier -> plan.txt -> hiver -> decembre -> 24.txt -> ls -a -> cat du message caché.
const t = (...lines) => `${lines.join('\n')}\n`;

export const TERMINAL = {
  user: 'terry',
  host: 'pompon-pc',
  home: '/home/terry',
  // Lire ce fichier (avec cat, grep, head ou tail) réussit l'énigme.
  target: '/atelier/hiver/decembre/.message_de_pompon.txt',
  banner: ['Welcome to pompon-pc (Pôle Nord OS 1.0)', 'Last login: Thu Dec 24 17:58:03 2026 from 10.0.0.7'],
  fs: {
    home: {
      terry: {
        'LISEZMOI.txt': t(
          'Salut Terry !', '',
          'C’est Pompon. J’ai ouvert un compte à',
          'ton nom sur mon ordinateur, parce que',
          'je sais que tu aimes ça.', '',
          'Mon message pour toi n’est pas dans',
          'ton dossier personnel. Je l’ai rangé',
          'dans mon atelier, tout au bout de',
          'l’ordinateur, à la racine.', '',
          'Les rennes classent tout par saison.', '',
          'Bon courage, détective !'),
        '.bashrc': t('# ~/.bashrc : réglages du terminal de Terry', 'export PS1="\\u@\\h:\\w\\$ "', 'alias ll="ls -l"', 'alias la="ls -a"'),
        '.profile': t('# ~/.profile : exécuté à la connexion', 'if [ -n "$BASH_VERSION" ]; then', '  . "$HOME/.bashrc"', 'fi'),
        '.bash_history': t('ls', 'cd /atelier', 'ls', 'cat plan.txt', 'cd hiver', 'ls', 'cd decembre', 'ls -a', 'cat .message_de_pompon.txt', 'exit'),
        Documents: {
          'liste_cadeaux.txt': t(
            'LISTE DES CADEAUX (copie du registre)', '',
            '1. Charly ....... adresse : ERREUR',
            '2. Lou .......... adresse : ERREUR',
            '3. Terry ........ adresse : ERREUR',
            '4. Céline ....... adresse : ERREUR',
            '5. Johan ........ adresse : ERREUR',
            '6. Bonus 1 ...... adresse : ERREUR',
            '7. Bonus 2 ...... adresse : ERREUR', '',
            'Le registre est brouillé.',
            'C’est de ma faute. Pardon !'),
          'excuses.txt': t(
            'Brouillon de lettre', '',
            'Chers tous,',
            'je voulais juste vous faire une',
            'surprise. J’ai tout mélangé. Je',
            'n’ose pas envoyer cette lettre...'),
          'courses_noel.txt': t('- 12 kg de carottes (pour les rennes)', '- 3 rouleaux de papier cadeau', '- du chocolat chaud', '- des pansements (le scotch, ça colle)'),
          brouillons: {
            'recette_chocolat.txt': t('Chocolat chaud du Pôle Nord', '', '1. Chauffer du lait.', '2. Ajouter beaucoup de chocolat.', '3. Ajouter encore du chocolat.', '4. Servir avec des guimauves.'),
            '.ancien_plan.txt': t(
              'ANCIEN PLAN (abandonné)', '',
              'J’avais d’abord caché mon message',
              'dans /atelier/ete, au soleil.',
              'Les rennes ont chaud, le papier a',
              'fondu... Plan abandonné !'),
          },
        },
        Images: {
          'renne.txt': String.raw`
  \\_//
  (o.o)   Rodolphe, mon renne
  (> <)   (nez rouge non fourni)
`,
          'selfie_pompon.txt': t('[image trop lourde pour ce terminal]', 'Pompon, avec un bonnet de travers.'),
        },
        Musique: {
          'berceuse.txt': t('mi sol la sol mi ré do', '(à fredonner doucement)'),
        },
        Telechargements: {
          'mise_a_jour_pere_noel.txt': t('Mise à jour 7.0 du Père Noël : terminée.', 'Nouveautés : traîneau plus rapide,', 'rennes plus polis.'),
        },
      },
    },
    atelier: {
      'plan.txt': t(
        'PLAN DE L’ATELIER', '',
        'Les rennes rangent tout par saison :',
        'printemps, ete, automne, hiver.', '',
        'Chaque saison a ses dossiers par mois.',
        'Tout ce qui concerne le Père Noël est',
        'rangé dans la saison où il passe.'),
      printemps: { 'notes.txt': t('Printemps : les rennes muent.', 'Il y a du poil partout.', 'Rien d’utile ici.') },
      ete: { 'notes.txt': t('Été : trop chaud pour les rennes.', 'L’atelier est fermé.', 'Rien d’utile ici.') },
      automne: { 'notes.txt': t('Automne : on ramasse les feuilles', 'et les carottes.', 'Rien d’utile ici.') },
      hiver: {
        decembre: {
          '24.txt': t(
            '24 décembre : journal de l’atelier', '',
            'Tout est prêt. Les rennes sont',
            'nerveux, le traîneau est chargé.', '',
            'Mon vrai message pour Terry n’est pas',
            'dans ce fichier. Je l’ai rendu',
            'invisible : son nom commence par',
            'un point.'),
          '25.txt': t('Pas encore ! Reviens demain matin.'),
          '.message_de_pompon.txt': t(
            'Terry,', '',
            'Tu as trouvé mon message caché.',
            'Bravo, tu es un vrai détective !', '',
            'Pardon pour tout ce désordre. Pour me',
            'faire pardonner, ton cadeau est caché',
            'à l’étage.', '',
            'Appuie sur le bouton sous le terminal :',
            'la photo de la cachette s’affichera.', '',
            '- Pompon'),
        },
        janvier: { 'vacances.txt': t('Janvier : les rennes dorment.', 'Ne pas déranger.') },
        fevrier: { 'vacances.txt': t('Février : les rennes font du ski.', 'Retour la semaine prochaine.') },
      },
    },
    etc: { hostname: t('pompon-pc') },
    bin: {}, tmp: {}, usr: {}, var: {},
  },
};
