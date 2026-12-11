// Pièce mystérieuse : une image de pièce contient un objet qui n'a rien à y faire (une botte de lutin).
// L'enfant le touche, puis cherche la vraie botte dans la vraie pièce : elle cache une bande du planning.
// Terry fait la même mission en texte si Charly a quitté le jeu.
import { el, clear } from '../ui/dom.js';
import { img, audio } from '../../data/assets.js';
import { MYSTERY_HOTSPOT, MYSTERY_ASPECT } from '../../data/ch3.js';
import { isInsideHotspot, toContentPoint } from '../lib/hotspot.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountAudioButtons } from '../ui/audio.js';
import { iconButton } from '../ui/identity.js';

export function mount(root, { mission, audio: player, done }) {
  const voiceMode = mission.player === 'charly';
  const guard = createTapGuard(250);
  const cleanups = [];
  const voice = el('div', { class: 'voice-row' });
  const h = MYSTERY_HOTSPOT;
  const room = el('div', { class: 'mystery', role: 'img', 'aria-label': 'Une pièce de la maison' },
    el('img', { src: img('scene-mystery-room'), alt: '', draggable: 'false' }));
  let misses = 0;

  const found = () => {
    clear(root);
    const finish = el('div', { class: 'center-block' });
    if (voiceMode) {
      const foundVoice = el('div', { class: 'voice-row' });
      root.append(foundVoice);
      cleanups.push(mountAudioButtons(foundVoice, audio('voice-ch3-charly-found'), { play: 'Écouter', replay: 'Réécouter' }, player));
    } else {
      root.append(el('p', { class: 'intro' }, 'C’est une botte de lutin. Cherche la même dans la vraie pièce : elle cache une bande de papier. Elle sert à Johan.'));
    }
    finish.append(el('img', { class: 'hideout', src: img('scene-boot'), alt: '' }),
      iconButton('ui-yes', voiceMode ? 'Je l’ai trouvée' : 'J’ai la bande', () => { if (guard()) done(); }, 'primary'));
    root.append(finish);
  };

  room.addEventListener('click', (e) => {
    if (!guard()) return;
    const box = room.getBoundingClientRect();
    const point = toContentPoint({ x: e.clientX, y: e.clientY }, box, MYSTERY_ASPECT);
    if (isInsideHotspot(point, h)) return found();
    misses += 1;
    room.classList.add('shake'); setTimeout(() => room.classList.remove('shake'), 400);
    // Après deux essais à côté, un halo montre où regarder : aucun échec, jamais.
    if (misses === 2) room.append(el('div', { class: 'mystery-ring', style: `left:${(h.x - h.r) * 100}%;top:${(h.y - h.r) * 100}%;width:${h.r * 200}%;height:${h.r * 200}%` }));
  });

  if (voiceMode) {
    root.append(voice, room);
    cleanups.push(mountAudioButtons(voice, audio('voice-ch3-charly-intro'), { play: 'Écouter', replay: 'Réécouter' }, player));
  } else {
    root.append(
      el('p', { class: 'intro' }, 'Mission de Charly : s’il a quitté le jeu, elle est pour toi. Un objet n’a rien à faire dans cette pièce. Touche-le sur l’image.'),
      room);
  }
  return () => cleanups.forEach((fn) => fn());
}
