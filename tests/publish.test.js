import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// GitHub Pages passe par Jekyll, qui n'envoie PAS les fichiers/dossiers dont le nom commence par « _ » ou « . ».
const SERVED = ['assets', 'css', 'data', 'js', 'vendor'];
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return [p, ...(statSync(p).isDirectory() ? walk(p) : [])];
});

test('aucun fichier ni dossier publié ne commence par « _ » ou « . »', () => {
  const bad = SERVED.filter(existsSync).flatMap(walk).filter((p) => /(^|[\\/])[_.][^\\/]*$/.test(p));
  assert.deepEqual(bad, []);
});
test('.nojekyll est présent à la racine (publication sans filtrage Jekyll)', () => {
  assert.equal(existsSync('.nojekyll'), true);
});
test('tous les imports relatifs des modules pointent vers un fichier existant', () => {
  const files = ['js', 'data'].flatMap(walk).filter((p) => p.endsWith('.js'));
  const missing = [];
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"`]+)['"]/g)) {
      const target = join(f, '..', m[1]);
      if (!existsSync(target)) missing.push(`${f} -> ${m[1]}`);
    }
  }
  // Imports volontairement chargés plus tard, avec écran de secours : à retirer d'ici quand le fichier existe.
  const planned = ['js/pages/detective.js -> ../ui/cave.js']; // tâche 14
  assert.deepEqual(missing.filter((m) => !planned.includes(m)), []);
});
