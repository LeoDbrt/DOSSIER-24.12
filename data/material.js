import { ROOMS, ENVELOPE_ROOM, BOOT_ROOM } from './ch3.js';
// Ce qu'il faut préparer avant la partie (onglet Ressources de la page admin).
export const MATERIAL = [
  { id: 'pc', name: 'PC relié à la TV', detail: 'Câble HDMI, chargeur branché.' },
  { id: 'phones', name: 'Un téléphone ou une tablette par joueur', detail: 'Chargés, connectés à Internet, son activé.' },
  { id: 'gifts', name: '7 cadeaux', detail: '5 personnels à l’étage, 2 bonus au sous-sol.' },
  { id: 'envelope', name: 'Enveloppe du chapitre 3', detail: `À cacher dans ${ROOMS[ENVELOPE_ROOM].label}. Contient les 5 cartes « dessous de botte » et 5 des 6 bandes du planning (tout est dans print.html, à imprimer et découper).` },
  { id: 'boot', name: 'Botte de lutin (chapitre 3)', detail: `Contient la 6e bande du planning (celle de Johan, voir print.html). À cacher dans ${ROOMS[BOOT_ROOM].label}, à hauteur d’enfant : Charly (ou Terry) la cherche après avoir suivi les traces de pas.` },
  { id: 'lou-gift', name: 'Cadeau de Lou (chapitre 4)', detail: 'À cacher dans la chambre de Lou. L’image assets/img/scenes/hideout-lou.svg est provisoire : elle sera remplacée plus tard par une vidéo.' },
  { id: 'cellar-qr', name: 'QR code du sous-sol', detail: 'À imprimer ci-dessous et coller sur la porte.' },
];
