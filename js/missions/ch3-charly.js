// Traces de pas : des empreintes de lutin montent dans la neige. Seule la prochaine brille ; Charly les touche dans l'ordre
// jusqu'à ce qu'une botte apparaisse. Puis il cherche la vraie botte dans la maison : elle cache une bande du planning.
// Terry fait la même mission en texte si Charly a quitté le jeu.
import { el, clear } from '../ui/dom.js';
import { img } from '../../data/assets.js';
import { NOTES } from '../../data/notes.js';
import { TRAIL } from '../../data/ch3.js';
import { melodyToWav } from '../lib/wav.js';
import { stepAngles } from '../lib/steps.js';
import { createTapGuard } from '../lib/tapguard.js';
import { mountVoice } from '../ui/audio.js';
import { iconButton } from '../ui/identity.js';

// Ce que la botte cache et à qui elle sert : dit en images à Charly (qui ne lit pas) et en une phrase à l'adulte qui l'accompagne.
const BOOT_TEXT = 'La botte de lutin cache une bande de papier du planning. Cherche la même botte dans la maison, prends la bande et donne-la à Johan.';
const STEP_NOTES = ['C', 'D', 'E', 'F', 'G', 'A'];

export function mount(root, { mission, audio: player, done }) {
  const voiceMode = mission.player === 'charly';
  const guard = createTapGuard(250);
  const cleanups = [];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const voice = el('div', { class: 'voice-row' });
  const wav = (notes, stepSec) => URL.createObjectURL(new Blob([melodyToWav(notes, { stepSec })], { type: 'audio/wav' }));
  const urls = STEP_NOTES.map((n) => wav([NOTES[n]], 0.25));
  const fanfare = wav([NOTES.C, NOTES.E, NOTES.G, NOTES.A], 0.16);
  const angles = stepAngles(TRAIL.prints);
  const field = el('div', { class: 'steps-field' });
  let next = 0;

  const prints = TRAIL.prints.map(([x, y], i) => el('button', { type: 'button', class: 'step-print', 'aria-label': 'empreinte',
    style: `left:${x}%;top:${y}%;--rot:${angles[i]}deg` }, el('img', { src: img('ui-print'), alt: '', draggable: 'false' })));
  const refresh = () => prints.forEach((p, i) => { p.classList.toggle('lit', i < next); p.classList.toggle('next', i === next); p.disabled = i < next; });

  const found = () => {
    clear(root);
    const finish = el('div', { class: 'center-block' });
    if (voiceMode) {
      const foundVoice = el('div', { class: 'voice-row' });
      root.append(foundVoice);
      cleanups.push(mountVoice(foundVoice, 'voice-ch3-charly-found', player));
    }
    // En images : la botte (avec sa bande de papier qui dépasse) → la maison, où il faut chercher la même.
    const explain = el('div', { class: 'boot-explain', 'aria-hidden': 'true' },
      el('img', { class: 'bes-boot', src: img('scene-boot'), alt: '', draggable: 'false' }),
      el('span', { class: 'bes-arrow' }, '►'),
      el('div', { class: 'bes-house' }, el('img', { src: img('ui-house'), alt: '', draggable: 'false' }),
        el('img', { class: 'bes-mini', src: img('scene-boot'), alt: '', draggable: 'false' })));
    finish.append(explain,
      el('p', { class: voiceMode ? 'muted parent-note' : 'intro' }, (voiceMode ? 'Pour l’adulte qui accompagne Charly : ' : 'C’est une botte de lutin. ') + BOOT_TEXT),
      iconButton('ui-yes', voiceMode ? 'Je l’ai trouvée' : 'J’ai la bande', () => { if (guard()) done(); }, 'primary'));
    root.append(finish);
  };

  prints.forEach((p, i) => p.addEventListener('click', () => {
    if (i < next || next >= prints.length) return;
    if (i > next) {
      // Une empreinte qui ne brille pas : elle tremble, sans aucune sanction.
      p.classList.add('shake'); later(() => p.classList.remove('shake'), 450);
      return;
    }
    player.play(urls[i % urls.length]);
    next += 1; refresh();
    if (next === prints.length) {
      field.classList.add('done');
      field.append(el('img', { class: 'step-boot', src: img('scene-boot'), alt: '' }));
      later(() => player.play(fanfare), 250);
      later(found, 1700);
    }
  }));
  field.append(...prints);
  refresh();

  if (voiceMode) {
    root.append(voice, field);
    cleanups.push(mountVoice(voice, 'voice-ch3-charly-intro', player));
  } else {
    root.append(
      el('p', { class: 'intro' }, 'Mission de Charly : s’il a quitté le jeu, elle est pour toi. Des empreintes de lutin brillent dans la neige : touche-les dans l’ordre, de la première à la dernière.'),
      field);
  }
  return () => { timers.forEach(clearTimeout); cleanups.forEach((fn) => typeof fn === 'function' && fn()); [...urls, fanfare].forEach((u) => URL.revokeObjectURL(u)); };
}
