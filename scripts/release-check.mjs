// Liste ce qui reste à finir avant le jour J. Code de sortie 1 s'il reste quelque chose.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { MISSIONS } from '../data/missions.js';
import { IMAGES, IMAGES_PORTRAIT, AUDIO } from '../data/assets.js';
import { VOICE_BUTTONS } from '../data/voices.js';
import { SANTA_LINES, POMPON_LINES } from '../data/dialogue.js';
import { SFX_NAMES, sfxPath } from '../js/ui/sfx.js';

const problems = [];
for (const m of MISSIONS) if (m.draft) problems.push(`mission en brouillon : ${m.id}`);
// Les voix ne sont réclamées que si les boutons audio de Charly sont activés (VOICE_BUTTONS).
for (const [id, path] of Object.entries(VOICE_BUTTONS ? { ...IMAGES, ...IMAGES_PORTRAIT, ...AUDIO } : { ...IMAGES, ...IMAGES_PORTRAIT })) {
  if (!existsSync(path)) problems.push(`fichier manquant : ${path} (${id})`);
}
for (const { audio } of [...SANTA_LINES, ...POMPON_LINES]) if (audio && !existsSync(audio)) problems.push(`fichier manquant : ${audio} (voix de la TV)`);
for (const name of SFX_NAMES) if (!existsSync(sfxPath(name))) problems.push(`fichier manquant : ${sfxPath(name)} (bruitage)`);

const emoji = /\p{Extended_Pictographic}/u;
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const toScan = [...walk('js/pages'), ...walk('js/ui'), ...walk('js/missions'),
  ...['index.html', 'detective.html', 'admin.html', 'print.html'].filter(existsSync)]
  .filter((p) => ['.js', '.html'].includes(extname(p)));
for (const p of toScan) {
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
    if (emoji.test(line)) problems.push(`emoji dans l'interface : ${p}:${i + 1}`);
  });
}

if (problems.length === 0) { console.log('release-check : tout est prêt.'); process.exit(0); }
console.log(`release-check : ${problems.length} point(s) à finir`);
for (const p of problems) console.log(` - ${p}`);
process.exit(1);
