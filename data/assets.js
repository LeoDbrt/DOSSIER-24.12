// Manifeste des images et des sons : chaque fichier est appelé par son identifiant.
// Le script release-check vérifie que tous les fichiers existent.
export const IMAGES = {
  'symbol-star': 'assets/img/symbols/star.svg',
  'symbol-bell': 'assets/img/symbols/bell.svg',
  'symbol-snowflake': 'assets/img/symbols/snowflake.svg',
  'symbol-tree': 'assets/img/symbols/tree.svg',
  'symbol-gift': 'assets/img/symbols/gift.svg',
  'symbol-candle': 'assets/img/symbols/candle.svg',
  'symbol-candy': 'assets/img/symbols/candy.svg',
  'symbol-sled': 'assets/img/symbols/sled.svg',
  'symbol-mitten': 'assets/img/symbols/mitten.svg',
  'symbol-moon': 'assets/img/symbols/moon.svg',
  'scene-letter': 'assets/img/scenes/letter.svg',
  'scene-hideout-charly': 'assets/img/photos/charly-horizontal.jpg',
  'scene-hideout-lou': 'assets/img/photos/lou-horizontal.jpg',
  'scene-boot': 'assets/img/scenes/boot.svg',
  'scene-hideout-terry': 'assets/img/photos/terry-horizontal.jpg',
  'scene-hideout-celine': 'assets/img/photos/celine-horizontal.jpg',
  'scene-hideout-johan': 'assets/img/photos/johan-horizontal.jpg',
  'scene-bonus-1': 'assets/img/scenes/bonus-1.svg',
  'scene-bonus-2': 'assets/img/scenes/bonus-2.svg',
  'scene-workshop': 'assets/img/scenes/workshop.svg',
  'scene-north-map': 'assets/img/scenes/north-map.svg',
  'scene-sapin': 'assets/img/scenes/sapin.svg',
  // Pompon démasqué : montré seulement après la bonne accusation. Le petit dessin 'silhouette-pompon' (cartes imprimées, liste des suspects)
  // ne change pas : sinon il se distinguerait des autres et trahirait le coupable.
  'scene-pompon': 'assets/img/scenes/pompon-farceur.svg',
  'silhouette-sauveteur': 'assets/img/silhouettes/sauveteur.svg',
  'silhouette-popstar': 'assets/img/silhouettes/popstar.svg',
  'silhouette-technicien': 'assets/img/silhouettes/technicien.svg',
  'silhouette-coiffeur': 'assets/img/silhouettes/coiffeur.svg',
  'silhouette-pompon': 'assets/img/silhouettes/pompon.svg',
  'ui-play': 'assets/img/ui/play.svg',
  'ui-replay': 'assets/img/ui/replay.svg',
  'ui-hint': 'assets/img/ui/hint.svg',
  'ui-continue': 'assets/img/ui/continue.svg',
  'ui-quit': 'assets/img/ui/quit.svg',
  'ui-hand': 'assets/img/ui/hand.svg',
  'ui-print': 'assets/img/ui/print.svg',
  'ui-house': 'assets/img/ui/house.svg',
  'ui-yes': 'assets/img/ui/yes.svg',
  'ui-no': 'assets/img/ui/no.svg',
  'ui-camera': 'assets/img/ui/camera.svg',
  'avatar-lutin': 'assets/img/avatars/lutin.svg',
  'avatar-renne': 'assets/img/avatars/renne.svg',
  'avatar-pingouin': 'assets/img/avatars/pingouin.svg',
  'avatar-bonhomme': 'assets/img/avatars/bonhomme.svg',
  'avatar-ours': 'assets/img/avatars/ours.svg',
  'avatar-assistant': 'assets/img/avatars/assistant.svg',
};
// Version verticale des photos de cachette : affichée quand l'écran est en portrait (la version de IMAGES sert en paysage).
export const IMAGES_PORTRAIT = {
  'scene-hideout-charly': 'assets/img/photos/charly-vertical.jpg',
  'scene-hideout-lou': 'assets/img/photos/lou-vertical.jpg',
  'scene-hideout-terry': 'assets/img/photos/terry-vertical.jpg',
  'scene-hideout-celine': 'assets/img/photos/celine-vertical.jpg',
  'scene-hideout-johan': 'assets/img/photos/johan-vertical.jpg',
};
export const AUDIO = {
  'voice-ch1-charly-intro': 'assets/audio/voice-ch1-charly-intro.mp3',
  'voice-ch2-charly-intro': 'assets/audio/voice-ch2-charly-intro.mp3',
  'voice-ch3-charly-intro': 'assets/audio/voice-ch3-charly-intro.mp3',
  'voice-ch3-charly-found': 'assets/audio/voice-ch3-charly-found.mp3',
  'voice-ch4-charly-intro': 'assets/audio/voice-ch4-charly-intro.mp3',
  'voice-ch5-charly-intro': 'assets/audio/voice-ch5-charly-intro.mp3',
  'voice-ch5-charly-found': 'assets/audio/voice-ch5-charly-found.mp3',
};
export function img(id) {
  if (!(id in IMAGES)) throw new Error(`image inconnue : ${id}`);
  return IMAGES[id];
}
export function imgPortrait(id) {
  return IMAGES_PORTRAIT[id] ?? img(id);
}
export function audio(id) {
  if (!(id in AUDIO)) throw new Error(`son inconnu : ${id}`);
  return AUDIO[id];
}
