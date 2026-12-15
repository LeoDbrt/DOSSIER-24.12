// Boutons « écouter / réécouter » chez Charly. Désactivés : il n'y a pas d'enregistrement (la voix de synthèse a été refusée).
// Passer à true si les mp3 enregistrés par Léo sont rangés dans assets/audio : les boutons reviennent, et release-check réclame alors les fichiers.
// Charly a, à la place, un tuto animé sans son ni texte (data/tutorials.js).
export const VOICE_BUTTONS = false;

// Texte de chaque voix du Père Noël, pour un éventuel enregistrement. null = texte pas encore écrit. Plus d'aides parlées : l'ampoule relance le tuto.
export const VOICES = {
  'voice-ch1-charly-intro': 'Ho ho ho ! Bonjour Charly, c’est le Père Noël ! J’ai besoin de toi. Regarde bien les images. Il y en a deux pareilles. Touche-les !',
  'voice-ch2-charly-intro': null,
  'voice-ch3-charly-intro': 'Ho ho ho ! Charly, un lutin est passé par ici. Regarde, ses pas brillent dans la neige ! Touche-les, un par un.',
  'voice-ch3-charly-found': 'Bravo Charly ! Tu as trouvé la botte du lutin. Va vite chercher la même dans la maison. Il y a un papier dedans !',
  'voice-ch4-charly-intro': 'Ho ho ho ! Charly, le lutin a besoin de toi. Cherche les trois étoiles cachées parmi les images. Touche-les !',
  'voice-ch5-charly-intro': 'Ho ho ho ! Charly, des cadeaux fantômes se cachent sur la scène ! Touche-les pour les attraper !',
  'voice-ch5-charly-found': 'Bravo Charly ! Tu as attrapé tous les cadeaux fantômes. Montre ton écran à un grand : il a un secret à dire à l’écran !',
};
// Texte validé mais pas encore relié à un bouton du jeu.
export const VOICE_PENDING = [
  { label: 'Bravo du chapitre 1', text: 'Ho ho ho ! Bravo Charly ! Tu as trouvé une étoile. Montre-la à Léo !' },
];
