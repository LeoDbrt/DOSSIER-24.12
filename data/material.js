import { ROOMS, ENVELOPE_ROOM, BOOT_ROOM } from './ch3.js';
// Ce qu'il faut préparer avant la partie (onglet Ressources de la page admin).
export const MATERIAL = [
  { id: 'pc', name: 'PC relié à la TV', detail: 'Câble HDMI, chargeur branché.' },
  { id: 'phones', name: 'Un téléphone ou une tablette par joueur', detail: 'Chargés, connectés à Internet, son activé.' },
  { id: 'gifts', name: '7 cadeaux', detail: '5 personnels, tous cachés à l’étage (le jeu ne nomme jamais la pièce : seule la photo montre l’endroit), 2 bonus au sous-sol.' },
  { id: 'gift-tags', name: 'Trois étiquettes de code (chapitre 6)', detail: 'À imprimer depuis print.html, à découper et à coller sur les cadeaux de Terry, Céline et Johan avant de les cacher. Le code à 3 chiffres n’apparaît pas sur les téléphones : sans le cadeau en main, impossible de le taper à la TV.' },
  { id: 'envelope', name: 'Enveloppe du chapitre 3', detail: `À cacher dans ${ROOMS[ENVELOPE_ROOM].label}. Contient les 5 cartes « dessous de botte » et 5 des 6 bandes du planning (tout est dans print.html, à imprimer et découper).` },
  { id: 'boot', name: 'Botte de lutin (chapitre 3)', detail: `Contient la 6e bande du planning (celle de Johan, voir print.html). À cacher dans ${ROOMS[BOOT_ROOM].label}, à hauteur d’enfant : Charly (ou Terry) la cherche après avoir suivi les traces de pas.` },
  { id: 'lou-gift', name: 'Cadeau de Lou (chapitre 4)', detail: 'À cacher à l’étage, exactement comme sur la photo de Lou (assets/img/photos/lou-vertical.jpg et lou-horizontal.jpg, l’une ou l’autre selon l’orientation de l’écran).' },
  { id: 'hideouts-upstairs', name: 'Cachettes des cadeaux de Charly, Terry, Céline et Johan', detail: 'Tous à l’étage, aux endroits exacts des photos (assets/img/photos : charly, terry, celine, johan, chacune en version verticale et horizontale ; celle de Céline apparaît sous la buée d’un miroir). Le jeu dit seulement « à l’étage » : aucune pièce n’est nommée.' },
  { id: 'hideouts-cellar', name: 'Les deux cadeaux bonus (sous-sol)', detail: 'À cacher dans l’atelier secret (sous-sol). Les images assets/img/scenes/bonus-1.svg et bonus-2.svg sont provisoires : à remplacer par une photo de chaque cachette.' },
  { id: 'cellar-qr', name: 'QR code du sous-sol', detail: 'À imprimer ci-dessous et coller sur la porte.' },
];
