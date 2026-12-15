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
  'scene-hideout-charly': 'assets/img/scenes/hideout-charly.svg',
  'scene-hideout-lou': 'assets/img/scenes/hideout-lou.svg',
  'scene-mystery-room': 'assets/img/scenes/mystery-room.svg',
  'scene-boot': 'assets/img/scenes/boot.svg',
  'scene-stage-flag': 'assets/img/scenes/stage-flag.svg',
  'scene-north-map': 'assets/img/scenes/north-map.svg',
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
export const AUDIO = {
  'voice-ch1-charly-intro': 'assets/audio/voice-ch1-charly-intro.mp3',
  'voice-ch1-charly-hint1': 'assets/audio/voice-ch1-charly-hint1.mp3',
  'voice-ch1-charly-hint2': 'assets/audio/voice-ch1-charly-hint2.mp3',
  'voice-ch1-charly-hint3': 'assets/audio/voice-ch1-charly-hint3.mp3',
  'voice-ch2-charly-intro': 'assets/audio/voice-ch2-charly-intro.mp3',
  'voice-ch2-charly-hint1': 'assets/audio/voice-ch2-charly-hint1.mp3',
  'voice-ch2-charly-hint2': 'assets/audio/voice-ch2-charly-hint2.mp3',
  'voice-ch2-charly-hint3': 'assets/audio/voice-ch2-charly-hint3.mp3',
  'voice-ch2-charly-gift': 'assets/audio/voice-ch2-charly-gift.mp3',
  'voice-ch3-charly-intro': 'assets/audio/voice-ch3-charly-intro.mp3',
  'voice-ch3-charly-hint1': 'assets/audio/voice-ch3-charly-hint1.mp3',
  'voice-ch3-charly-hint2': 'assets/audio/voice-ch3-charly-hint2.mp3',
  'voice-ch3-charly-hint3': 'assets/audio/voice-ch3-charly-hint3.mp3',
  'voice-ch3-charly-found': 'assets/audio/voice-ch3-charly-found.mp3',
  'voice-ch4-charly-intro': 'assets/audio/voice-ch4-charly-intro.mp3',
  'voice-ch4-charly-hint1': 'assets/audio/voice-ch4-charly-hint1.mp3',
  'voice-ch4-charly-hint2': 'assets/audio/voice-ch4-charly-hint2.mp3',
  'voice-ch4-charly-hint3': 'assets/audio/voice-ch4-charly-hint3.mp3',
  'voice-ch5-charly-intro': 'assets/audio/voice-ch5-charly-intro.mp3',
  'voice-ch5-charly-hint1': 'assets/audio/voice-ch5-charly-hint1.mp3',
  'voice-ch5-charly-hint2': 'assets/audio/voice-ch5-charly-hint2.mp3',
  'voice-ch5-charly-hint3': 'assets/audio/voice-ch5-charly-hint3.mp3',
  'voice-ch5-charly-found': 'assets/audio/voice-ch5-charly-found.mp3',
};
export function img(id) {
  if (!(id in IMAGES)) throw new Error(`image inconnue : ${id}`);
  return IMAGES[id];
}
export function audio(id) {
  if (!(id in AUDIO)) throw new Error(`son inconnu : ${id}`);
  return AUDIO[id];
}
