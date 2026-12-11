# Le Grand Jeu de Noël — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire le site statique du Grand Jeu de Noël (écran commun TV, pages des cinq détectives, page admin), jouable de bout en bout depuis GitHub Pages.

**Architecture:** Pages HTML statiques et modules ES, sans étape de build. Toute la logique du jeu vit dans `js/lib` (fonctions pures testées avec `node:test`), l'interface dans `js/ui` et `js/pages`, le contenu dans `data/`. Aucune synchronisation entre appareils : l'état est local à chaque appareil et les joueurs relaient codes et QR codes.

**Tech Stack:** HTML/CSS/JS (modules ES), Node 20+ (seulement pour les tests et les scripts), `qrcode-generator` (copié dans `vendor/`), GitHub Pages.

**Spec:** « Le Grand Jeu de Noël — Document de conception v2 » (https://claude.ai/artifact/5WCcavnmT4MjgvfuJzWgVA), exporté en Markdown dans `docs/spec.md` à la Task 1. L'exécutant lit la spec et ce plan.

## Global Constraints

- Hébergement : GitHub Pages, site statique. Pas de base de données, pas de comptes, pas d'étape de build.
- Aucune requête réseau vers un autre site : bibliothèques et polices sont dans le dépôt.
- Responsive : téléphones, tablettes, et TV 1920×1080 pour l'écran commun. L'écran commun se commande au clavier et à la souris, sans survol.
- Visuels : de vraies images partout, sans emojis provisoires. Chaque image est un fichier dans `assets/img/`, appelé par son identifiant depuis `data/`.
- Charly (3 ans) : aucun texte obligatoire, aucun calcul, voix guide, très grands boutons, retour positif immédiat.
- Son : bouton ▶ Écouter et ↻ Rejouer sur l'écran du joueur, jamais de lecture automatique.
- Aides : 3 niveaux, débloqués après environ deux minutes.
- Cadeaux : Charly vers 15 min (fin du chapitre 2), Lou vers 30 min (fin du chapitre 4), les trois autres à la fin, puis les 2 bonus au sous-sol.
- Quitter : réservé à Charly et Lou après leur cadeau, protégé par un code visible dans la page admin.
- Les réponses sont dans le code (accepté). Le contenu du jeu est séparé de la structure du site.
- Matériel physique : 2 objets (enveloppe du chapitre 3, QR code sur la porte du sous-sol).
- L'architecture ne doit pas empêcher d'ajouter plus tard un serveur Node/Express sur le PC. Une base en ligne (option B) n'est envisagée que si elle est locale et totalement gratuite.
- Ton : mystérieux, drôle, magique, jamais inquiétant.

## Review Focus

1. **Perte de l'état local** (onglet vidé, navigation privée, appareil prêté) : le joueur doit pouvoir se réidentifier en rescannant son QR, sans plantage. Testé aux Tasks 2 et 8.
2. **Saisie de codes approximative** (majuscules, accents, espaces, `O` pour `0`, clavier de la TV) : la bonne réponse est acceptée, une mauvaise ne bloque jamais et ne punit pas. Testé à la Task 3.
3. **Son bloqué ou superposé** (iOS silencieux, deux sons en même temps, onglet en arrière-plan) : un seul son à la fois, un message clair et un bouton pour réessayer. Testé à la Task 7.
4. **Appuis maladroits des enfants** (double appui, appuis rapides, rafraîchissement en cours de mission) : pas de double validation ni de perte de progression. Testé aux Tasks 2 et 6.
5. **QR de chapitre scanné dans le désordre, ou TV mal calée** (marges de dépassement, résolution inattendue) : le chapitre s'ouvre sans erreur, l'interface reste lisible. Testé aux Tasks 2 et 15.
6. **Symbole tapé deux fois sur la TV, ou règle d'ordre inconnue des joueurs** : un doublon est ignoré, la TV et la page du joueur disent que l'ordre est libre. Testé à la Task 10b.

---

## File Structure

```
index.html  detective.html  admin.html  print.html
css/base.css  css/mobile.css  css/tv.css
js/lib/      storage.js state.js codes.js hints.js links.js entry.js
             ciphers.js ordering.js hotspot.js simon.js grid-puzzle.js
             suspects.js symbols.js tapguard.js diagnostics.js
js/ui/       audio.js qr.js keypad.js board.js hints-ui.js quit.js identity.js
js/pages/    tv.js detective.js admin.js
js/missions/ ch1-*.js ch2-*.js ch3-*.js ch4-*.js ch6-*.js   (un module par mission)
data/        config.js players.js chapters.js missions.js suspects.js assets.js
assets/img/  symbols/ avatars/ scenes/ silhouettes/ ui/   assets/audio/
vendor/qrcode.js   scripts/release-check.mjs   tests/*.test.js   docs/spec.md
```

---

### Task 1: Dépôt, tests et déploiement GitHub Pages

**Files:**
- Create: `package.json`, `.gitignore`, `README.md`, `index.html`, `docs/spec.md`, `tests/smoke.test.js`

**Interfaces:**
- Produces: `npm test` (lance `node --test`), `npm run serve` (serveur local), une URL GitHub Pages qui affiche `index.html`.

- [ ] **Step 1: Créer le dépôt**

Sur GitHub, créer un dépôt public `grand-jeu-noel`. En local : `git init`, `git branch -M main`, `git remote add origin <url>`. Le site sera à `https://<utilisateur>.github.io/grand-jeu-noel/`.

- [ ] **Step 2: `package.json`**

`{"type":"module","scripts":{"test":"node --test","serve":"npx serve .","release-check":"node scripts/release-check.mjs"}}`

- [ ] **Step 3: Écrire le test de fumée `tests/smoke.test.js`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
test('le harnais de tests tourne', () => assert.equal(1 + 1, 2));
```

Run: `npm test`. Expected: 1 test passé.

- [ ] **Step 4: `index.html` provisoire et `docs/spec.md`**

`index.html` affiche le titre « Le Grand Jeu de Noël ». Exporter la spec en Markdown dans `docs/spec.md`.

- [ ] **Step 5: Publier et vérifier**

`git add .` puis `git commit -m "chore: scaffold"` puis `git push -u origin main`. Dans Settings → Pages, choisir « Deploy from a branch », `main`, dossier `/ (root)`. Expected : l'URL affiche le titre en moins de 2 minutes.

---

### Task 2: Stockage local et état du jeu

**Files:**
- Create: `js/lib/storage.js`, `js/lib/state.js`, `tests/state.test.js`

**Interfaces:**
- Produces:
  - `createStore(backend?: Storage | null): { get(key: string, fallback: any): any, set(key: string, value: any): boolean, remove(key: string): void, clearPrefix(prefix: string): void }`. Toutes les clés sont préfixées `noel:`. `set` renvoie `false` si la persistance échoue, la valeur reste en mémoire.
  - `createGameState(store): { identity(): Identity | null, setIdentity(i: Identity): void, openChapter(n: number): void, openedChapters(): number[], currentChapter(): number, completeMission(id: string): void, isMissionDone(id: string): boolean, reset(): void }` avec `Identity = { playerId: string, detectiveName: string, avatarId: string }`.

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/lib/storage.js';
import { createGameState } from '../js/lib/state.js';

test('le stockage retombe en mémoire quand le navigateur refuse', () => {
  const broken = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } };
  const s = createStore(broken);
  assert.equal(s.set('a', 1), false);
  assert.equal(s.get('a', 0), 1);
});
test('un chapitre ouvert dans le désordre ne casse rien', () => {
  const g = createGameState(createStore(null));
  g.openChapter(3); g.openChapter(2);
  assert.deepEqual(g.openedChapters(), [2, 3]);
  assert.equal(g.currentChapter(), 3);
});
test('completeMission est idempotent', () => {
  const g = createGameState(createStore(null));
  g.completeMission('ch1-lou'); g.completeMission('ch1-lou');
  assert.equal(g.isMissionDone('ch1-lou'), true);
});
test('reset efface identité et progression', () => {
  const g = createGameState(createStore(null));
  g.setIdentity({ playerId: 'lou', detectiveName: 'Agent Flocon', avatarId: 'renne' });
  g.openChapter(2); g.reset();
  assert.equal(g.identity(), null);
  assert.deepEqual(g.openedChapters(), []);
});
```

- [ ] **Step 2: Lancer les tests, ils échouent**

Run: `npm test`. Expected: échec « module introuvable ».

- [ ] **Step 3: Implémenter `storage.js` et `state.js`**

Passer `localStorage` par défaut dans le navigateur. Garder une `Map` en repli. Encoder en JSON. `currentChapter()` renvoie le plus grand chapitre ouvert, `0` si aucun.

- [ ] **Step 4: Les tests passent**

Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Commit**

`git add js tests && git commit -m "feat: stockage local et état du jeu" && git push`

---

### Task 3: Correction des réponses, code de sortie, déblocage des aides

**Files:**
- Create: `js/lib/codes.js`, `js/lib/hints.js`, `data/config.js`, `tests/codes.test.js`

**Interfaces:**
- Produces:
  - `normalizeAnswer(input: string): string` : minuscules, sans accents, seulement lettres et chiffres.
  - `normalizeDigits(input: string): string` : garde les chiffres, lit `O`/`o` comme `0` et `l`/`I` comme `1`.
  - `checkAnswer(input: string, accepted: string[]): boolean`
  - `verifyExitCode(input: string, code: string): boolean`
  - `unlockedHintLevel(startedAtMs: number, nowMs: number, cfg?: { firstAfterMs: number, stepMs: number, levels: number }): number` (de 0 à `levels`).
  - `data/config.js` : `HINTS = { firstAfterMs: 120000, stepMs: 120000, levels: 3 }`, `EXIT_CODE = '2412'`, `CODE_ORDER = ['charly','lou','terry','celine','johan']`, `MODIFICATION_HOUR = 22`. Ces valeurs sont des choix du plan, modifiables par Léo.

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAnswer, normalizeDigits, checkAnswer, verifyExitCode } from '../js/lib/codes.js';
import { unlockedHintLevel } from '../js/lib/hints.js';

test('tolère majuscules, accents, espaces', () => {
  assert.equal(normalizeAnswer('  Neige! '), 'neige');
  assert.equal(normalizeAnswer('Étoile'), 'etoile');
  assert.equal(checkAnswer('LA CLOCHE  sonne', ['laclochesonne']), true);
});
test('une mauvaise réponse renvoie simplement false', () => assert.equal(checkAnswer('', ['neige']), false));
test('chiffres tolérants', () => {
  assert.equal(normalizeDigits('5 6-4 3 1'), '56431');
  assert.equal(normalizeDigits('5643l'), '56431');
  assert.equal(normalizeDigits('O12'), '012');
});
test('code de sortie', () => {
  assert.equal(verifyExitCode(' 2412 ', '2412'), true);
  assert.equal(verifyExitCode('0000', '2412'), false);
});
test('aides : un niveau toutes les deux minutes', () => {
  assert.equal(unlockedHintLevel(0, 119999), 0);
  assert.equal(unlockedHintLevel(0, 120000), 1);
  assert.equal(unlockedHintLevel(0, 240000), 2);
  assert.equal(unlockedHintLevel(0, 360000), 3);
  assert.equal(unlockedHintLevel(0, 3600000), 3);
});
```

- [ ] **Step 2: Lancer les tests, ils échouent**

Run: `npm test`. Expected: FAIL (modules absents).

- [ ] **Step 3: Implémenter `codes.js`, `hints.js`, `data/config.js`**

Utiliser `String.prototype.normalize('NFD')` pour retirer les accents. `unlockedHintLevel` renvoie `0` avant `firstAfterMs`, puis `1 + floor((elapsed - firstAfterMs) / stepMs)`, plafonné à `levels`.

- [ ] **Step 4: Les tests passent**

Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Commit**

`git add js data tests && git commit -m "feat: correction des réponses et aides" && git push`

---

### Task 4: Liens profonds et QR codes

**Files:**
- Create: `js/lib/links.js`, `js/ui/qr.js`, `vendor/qrcode.js`, `tests/links.test.js`

**Interfaces:**
- Produces:
  - `PLAYER_IDS = ['charly','lou','terry','celine','johan']`
  - `buildPlayerLink(baseUrl: string, playerId: string): string`
  - `buildChapterLink(baseUrl: string, chapter: number): string`
  - `buildFinalLink(baseUrl: string): string` (le QR de la porte du sous-sol)
  - `parseLink(url: string): { playerId?: string, chapter?: number, final?: boolean }` : ignore toute valeur invalide.
  - `renderQr(el: HTMLElement, text: string, sizePx: number): void`

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlayerLink, buildChapterLink, buildFinalLink, parseLink } from '../js/lib/links.js';
const B = 'https://x.github.io/grand-jeu-noel';
test('construction', () => {
  assert.equal(buildPlayerLink(B, 'lou'), `${B}/detective.html?p=lou`);
  assert.equal(buildChapterLink(B + '/', 3), `${B}/detective.html?c=3`);
  assert.equal(buildFinalLink(B), `${B}/detective.html?f=cave`);
});
test('analyse et valeurs invalides', () => {
  assert.deepEqual(parseLink(`${B}/detective.html?p=lou`), { playerId: 'lou' });
  assert.deepEqual(parseLink(`${B}/detective.html?c=3`), { chapter: 3 });
  assert.deepEqual(parseLink(`${B}/detective.html?f=cave`), { final: true });
  assert.deepEqual(parseLink(`${B}/detective.html?c=9`), {});
  assert.deepEqual(parseLink(`${B}/detective.html?p=bob&c=abc`), {});
});
```

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL.

- [ ] **Step 3: Implémenter `links.js`**

Utiliser `new URL`. Les chapitres valides vont de 1 à 6.

- [ ] **Step 4: Les tests passent**

Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Intégrer `qrcode-generator`**

`npm install --save-dev qrcode-generator`, puis copier `node_modules/qrcode-generator/qrcode.js` vers `vendor/qrcode.js` (GitHub Pages ne sert pas `node_modules`). `renderQr` insère le SVG produit par `createSvgTag` dans `el`. Vérification manuelle : afficher un QR de `buildPlayerLink` sur l'écran et le scanner avec un téléphone. Expected : la page s'ouvre.

- [ ] **Step 6: Commit**

`git add js vendor tests package.json && git commit -m "feat: liens profonds et QR codes" && git push`

---

### Task 5: Données du jeu, manifeste d'images et contrôle de livraison

**Files:**
- Create: `data/players.js`, `data/chapters.js`, `data/suspects.js`, `data/missions.js`, `data/assets.js`, `scripts/release-check.mjs`, `tests/data.test.js`

**Interfaces:**
- Produces:
  - `PLAYERS: { id, firstName, roleName, giftAtMinute: number | null, canQuit: boolean }[]` avec les rôles de la spec : Charly (L'Œil de lynx, 15, quitte oui), Lou (L'Exploratrice, 30, oui), Terry (Le Cryptographe), Céline (L'Enquêtrice), Johan (Le Stratège).
  - `CHAPTERS: { n: number, title: string, startMin: number, endMin: number }[]` avec les bornes `[0,5] [5,13] [13,23] [23,33] [33,41] [41,55]` et les titres de la spec.
  - `MISSIONS: Mission[]` avec `Mission = { id: string, chapter: number, player: string, kind: string, answers: string[], hints: { text?: string, voice?: string }[], symbol?: string, digit?: number, digitFor?: string, images?: string[], audio?: string[], draft?: boolean }`. `digitFor` désigne le joueur dont le chiffre est livré, ce qui permet la délégation à Terry. Cette tâche crée dès maintenant les missions du chapitre 1 (symboles) et du chapitre 4 (chiffres), avec `draft: true` pour tout contenu rédactionnel non encore écrit ; les missions des autres chapitres sont ajoutées dans leurs tâches.
  - `SUSPECTS` : `sauveteur`, `popstar`, `technicien`, `coiffeur`, `pompon` (le coupable), chacun lié à un lieu.
  - `img(id: string): string` (chemin du fichier, lève une erreur si l'identifiant est inconnu) et `audio(id: string): string`.
- Valeurs fixées par ce plan, modifiables dans `data/missions.js` :
  - Symboles du chapitre 1 : Charly `star`, Lou `bell`, Terry `snowflake`, Céline `tree`, Johan `gift`.
  - Chiffres du chapitre 4 : Charly 5, Lou 6, Terry 4, Céline 3, Johan 1, donc le code du chapitre 5 est `56431` (ordre `CODE_ORDER`).
  - **Charly, chiffre du chapitre 4** : sa mission d'assistant suit la même règle de délégation que celle du chapitre 3. S'il a quitté, Terry la fait et donne le chiffre 5.

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS } from '../data/players.js';
import { CHAPTERS } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { img } from '../data/assets.js';

test('chapitres et horaires conformes à la spec', () => {
  assert.deepEqual(CHAPTERS.map(c => [c.startMin, c.endMin]), [[0,5],[5,13],[13,23],[23,33],[33,41],[41,55]]);
});
test('chapitre 1 : une mission par joueur, chacune donne un symbole', () => {
  const m = MISSIONS.filter(x => x.chapter === 1);
  assert.deepEqual(m.map(x => x.player).sort(), PLAYERS.map(p => p.id).sort());
  assert.ok(m.every(x => typeof x.symbol === 'string'));
});
test('chapitre 4 : cinq chiffres qui forment 56431', () => {
  const digits = ['charly','lou','terry','celine','johan']
    .map(p => MISSIONS.find(x => x.chapter === 4 && x.digitFor === p).digit);
  assert.equal(digits.join(''), '56431');
});
test('chaque mission a 3 aides, et celles de Charly sont vocales', () => {
  for (const x of MISSIONS) assert.equal(x.hints.length, 3, x.id);
  for (const x of MISSIONS.filter(m => m.player === 'charly')) assert.ok(x.hints.every(h => h.voice && !h.text), x.id);
});
test('un identifiant d’image inconnu est une erreur', () => assert.throws(() => img('nimporte-quoi')));
```

(`digitFor` désigne le joueur dont le chiffre est livré, ce qui permet la délégation.)

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL.

- [ ] **Step 3: Écrire les fichiers de données**

Utiliser les valeurs fixées plus haut (symboles, chiffres, ordre du code) et `draft: true` pour les textes et les médias pas encore produits.

- [ ] **Step 4: Écrire `scripts/release-check.mjs`**

Il échoue (code de sortie 1) et liste : toute mission `draft: true`, toute image ou audio du manifeste dont le fichier est absent, tout emoji (`\p{Extended_Pictographic}`) dans `*.html`, `js/pages`, `js/ui`, `js/missions`.

- [ ] **Step 5: Les tests passent, le contrôle échoue (normal)**

Run: `npm test` puis `npm run release-check`. Expected : tests PASS, contrôle en échec avec la liste du reste à faire.

- [ ] **Step 6: Commit**

`git add data scripts tests && git commit -m "feat: données, manifeste d'images, contrôle de livraison" && git push`

---

### Task 6: Bibliothèque de puzzles purs

**Files:**
- Create: `js/lib/ciphers.js`, `ordering.js`, `hotspot.js`, `simon.js`, `grid-puzzle.js`, `suspects.js`, `symbols.js`, `tapguard.js`, `tests/puzzles.test.js`

**Interfaces:**
- Produces:
  - `binaryToText(bytes: string): string` (octets séparés par des espaces, lève `Error('bad binary')` sinon)
  - `caesarShift(text: string, shift: number): string` (majuscules A–Z, accepte un décalage négatif)
  - `findCaesarShift(cipherWord: string, plainWord: string): number`
  - `isCorrectOrder(user: string[], correct: string[]): boolean`
  - `isInsideHotspot(p: {x,y}, h: {x,y,r}): boolean` (coordonnées normalisées 0 à 1, bord inclus)
  - `ROUND_LENGTHS = [3,4,5]`, `createSequence(round: number, rng?: () => number): number[]` (valeurs 0 à 3), `checkTaps(seq: number[], taps: number[]): 'wrong' | 'partial' | 'complete'`, `playbackIntervalMs(errorCount: number): number` (700, puis 1000 à partir de deux erreurs)
  - `solveGrid(rows: string[], cols: string[], clues: Clue[]): Record<string,string>[]` avec `Clue = { kind: 'is' | 'not', row, col } | { kind: 'notAny', row, cols: string[] }`
  - `remainingSuspects(all: string[], evidences: { id: string, clears: string[] }[]): string[]`
  - `isSymbolSet(entered: string[], expected: string[]): boolean` (même ensemble, sans doublon, ordre libre)
  - `createTapGuard(minGapMs: number, now?: () => number): () => boolean` (renvoie `false` pour un appui trop proche du précédent)

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { binaryToText, caesarShift, findCaesarShift } from '../js/lib/ciphers.js';
import { isCorrectOrder } from '../js/lib/ordering.js';
import { isInsideHotspot } from '../js/lib/hotspot.js';
import { createSequence, checkTaps, playbackIntervalMs } from '../js/lib/simon.js';
import { solveGrid } from '../js/lib/grid-puzzle.js';
import { remainingSuspects } from '../js/lib/suspects.js';
import { isSymbolSet } from '../js/lib/symbols.js';
import { createTapGuard } from '../js/lib/tapguard.js';

test('Terry, chapitre 1 : binaire vers texte', () => {
  assert.equal(binaryToText('01001110 01000101 01001001 01000111 01000101'), 'NEIGE');
  assert.equal(binaryToText('01000001'), 'A');
  assert.throws(() => binaryToText('0100'), /bad binary/);
});
test('Terry, chapitre 4 : César de décalage 7', () => {
  assert.equal(caesarShift('NOEL', 7), 'UVLS');
  assert.equal(caesarShift('CHAT', 3), 'FKDW');
  assert.equal(caesarShift('XBHAYL', -7), 'QUATRE');
  assert.equal(findCaesarShift('UVLS', 'NOEL'), 7);
});
test('ordre et zone', () => {
  assert.equal(isCorrectOrder(['a','b'], ['a','b']), true);
  assert.equal(isCorrectOrder(['b','a'], ['a','b']), false);
  assert.equal(isInsideHotspot({ x: .5, y: .5 }, { x: .5, y: .5, r: .1 }), true);
  assert.equal(isInsideHotspot({ x: .7, y: .5 }, { x: .5, y: .5, r: .1 }), false);
});
test('Simon de Lou : 4 pastilles, 3 manches, ralentit après 2 erreurs', () => {
  assert.equal(createSequence(1, () => 0).length, 3);
  assert.equal(createSequence(3, () => 0).length, 5);
  assert.ok(createSequence(2, () => 0.99).every(n => n === 3));
  assert.equal(checkTaps([0,1,2], []), 'partial');
  assert.equal(checkTaps([0,1,2], [0,1]), 'partial');
  assert.equal(checkTaps([0,1,2], [0,2]), 'wrong');
  assert.equal(checkTaps([0,1,2], [0,1,2]), 'complete');
  assert.equal(playbackIntervalMs(1), 700);
  assert.equal(playbackIntervalMs(2), 1000);
});
test('grille de déduction : exemple de l’aide-mémoire', () => {
  const sol = solveGrid(['Alice','Bob','Chloé'], ['thé','café','chocolat'], [
    { kind: 'notAny', row: 'Alice', cols: ['thé','café'] },
    { kind: 'not', row: 'Bob', col: 'thé' }]);
  assert.deepEqual(sol, [{ Alice: 'chocolat', Bob: 'café', Chloé: 'thé' }]);
});
test('grille de Céline : une seule solution avec 5 indices', () => {
  const rows = ['Comète','Éclair','Flocon','Givre'], cols = ['masque','brushing','massage','vernis'];
  const clues = [
    { kind: 'notAny', row: 'Comète', cols: ['masque','brushing'] },
    { kind: 'notAny', row: 'Flocon', cols: ['massage','brushing'] },
    { kind: 'not', row: 'Éclair', col: 'vernis' },
    { kind: 'not', row: 'Givre', col: 'masque' },
    { kind: 'not', row: 'Flocon', col: 'masque' }];
  assert.deepEqual(solveGrid(rows, cols, clues), [{ Comète: 'massage', Éclair: 'masque', Flocon: 'vernis', Givre: 'brushing' }]);
});
test('l’histoire est résoluble : il ne reste que Pompon', () => {
  const all = ['sauveteur','popstar','technicien','coiffeur','pompon'];
  const ev = [{ id: 'alibi22h', clears: ['sauveteur','coiffeur'] }, { id: 'studio', clears: ['popstar'] },
              { id: 'empreintes', clears: ['technicien'] }, { id: 'melodie', clears: [] }];
  assert.deepEqual(remainingSuspects(all, ev), ['pompon']);
});
test('symboles saisis dans n’importe quel ordre, sans doublon', () => {
  const exp = ['star','bell','snowflake','tree','gift'];
  assert.equal(isSymbolSet(['gift','tree','star','bell','snowflake'], exp), true);
  assert.equal(isSymbolSet(['star','star','bell','tree','gift'], exp), false);
});
test('anti-appuis rapides', () => {
  let t = 0; const ok = createTapGuard(400, () => t);
  assert.equal(ok(), true); t = 100; assert.equal(ok(), false); t = 500; assert.equal(ok(), true);
});
```

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL (modules absents).

- [ ] **Step 3: Implémenter les modules aux signatures ci-dessus**

`solveGrid` énumère les permutations de colonnes et filtre par les indices. `createSequence` calcule chaque valeur par `Math.floor(rng() * 4)`. `findCaesarShift` compare la première lettre des deux mots.

- [ ] **Step 4: Les tests passent**

Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Commit**

`git add js tests && git commit -m "feat: bibliothèque de puzzles purs" && git push`

---

### Task 7: Lecteur audio

**Files:**
- Create: `js/ui/audio.js`, `tests/audio.test.js`

**Interfaces:**
- Produces: `createAudioPlayer(AudioCtor?: typeof Audio): { play(src: string): Promise<'played' | 'blocked'>, stop(): void }`. Un seul son à la fois par page. `stop()` est appelé quand l'onglet passe en arrière-plan.
- UI : `mountAudioButtons(el: HTMLElement, src: string, labels: { play: string, replay: string }): void` affiche ▶ et ↻ sous forme d'images (`img('ui-play')`, `img('ui-replay')`).

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioPlayer } from '../js/ui/audio.js';

function fakeAudio(rejects = false) {
  const made = [];
  class A { constructor(src) { this.src = src; this.paused = true; this.currentTime = 0; made.push(this); }
    play() { if (rejects) return Promise.reject(new Error('NotAllowedError')); this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; } }
  return { A, made };
}
test('son bloqué par le navigateur : réponse « blocked » sans exception', async () => {
  const { A } = fakeAudio(true);
  assert.equal(await createAudioPlayer(A).play('a.mp3'), 'blocked');
});
test('un seul son à la fois', async () => {
  const { A, made } = fakeAudio();
  const p = createAudioPlayer(A);
  await p.play('a.mp3'); await p.play('b.mp3');
  assert.equal(made[0].paused, true);
  assert.equal(made[1].paused, false);
});
test('stop remet le son à zéro', async () => {
  const { A, made } = fakeAudio();
  const p = createAudioPlayer(A);
  await p.play('a.mp3'); p.stop();
  assert.equal(made[0].paused, true); assert.equal(made[0].currentTime, 0);
});
```

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL.

- [ ] **Step 3: Implémenter `createAudioPlayer` et `mountAudioButtons`**

Le message « touche encore pour écouter » s'affiche si `blocked`. Écouter une seconde fois n'empile pas les sons.

- [ ] **Step 4: Les tests passent, puis vérification sur un téléphone**

Run: `npm test`. Expected: PASS. Puis ouvrir une page de test sur un iPhone en mode silencieux : le message de réessai s'affiche.

- [ ] **Step 5: Commit**

`git add js tests && git commit -m "feat: lecteur audio à un son à la fois" && git push`

---

### Task 8: Coque de la page détective

**Files:**
- Create: `detective.html`, `css/base.css`, `css/mobile.css`, `js/lib/entry.js`, `js/pages/detective.js`, `js/ui/identity.js`, `js/ui/hints-ui.js`, `js/ui/quit.js`, `tests/entry.test.js`

**Interfaces:**
- Consumes: `parseLink`, `createGameState`, `unlockedHintLevel`, `verifyExitCode`, `PLAYERS`.
- Produces:
  - `decideEntry(link: { playerId?, chapter?, final? }, identity: Identity | null): 'confirm-player' | 'switch-player' | 'resume' | 'pick-player'`
  - `bootDetective(win: Window): void`

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { decideEntry } from '../js/lib/entry.js';
const terry = { playerId: 'terry', detectiveName: 'T', avatarId: 'a' };
test('premier scan de son QR : confirmation « c’est bien toi ? »', () => assert.equal(decideEntry({ playerId: 'lou' }, null), 'confirm-player'));
test('appareil déjà attribué à quelqu’un d’autre', () => assert.equal(decideEntry({ playerId: 'lou' }, terry), 'switch-player'));
test('QR de chapitre sur un appareil identifié : on reprend', () => assert.equal(decideEntry({ chapter: 3 }, terry), 'resume'));
test('état perdu puis QR de chapitre : on redemande qui est le joueur', () => assert.equal(decideEntry({ chapter: 3 }, null), 'pick-player'));
test('aucun lien, aucune identité', () => assert.equal(decideEntry({}, null), 'pick-player'));
```

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL.

- [ ] **Step 3: Implémenter `decideEntry`**

- [ ] **Step 4: Les tests passent**

Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Construire la page**

- Écran de confirmation « C'est bien toi, [prénom] ? », puis choix du nom de détective et de l'avatar (6 avatars en images, grands boutons ; pour Charly, voix guide et choix aidé par un adulte), puis révélation du rôle.
- `?c=N` appelle `state.openChapter(N)` ; la page affiche les missions du joueur pour le chapitre courant et un accès aux chapitres déjà ouverts.
- Zone d'aide : bouton « Un indice » actif selon `unlockedHintLevel`, trois niveaux, jamais punitif. Pour Charly, l'aide est une voix.
- Quitter : visible seulement pour `canQuit` après la mission cadeau ; l'écran propose « Je continue » ou « Je quitte » ; quitter demande `verifyExitCode`.
- Utiliser `createTapGuard(400)` sur les boutons de validation.
- Vérification manuelle sur un téléphone : scanner `?p=lou`, confirmer, choisir le nom et l'avatar, recharger la page. Expected : l'identité est conservée. Vider les données du site, rescanner `?c=3`. Expected : la page demande qui est le joueur.

- [ ] **Step 6: Commit**

`git add . && git commit -m "feat: coque de la page détective" && git push`

---

### Task 9: Coque de l'écran commun (TV)

**Files:**
- Create: `index.html` (remplace le provisoire), `css/tv.css`, `js/pages/tv.js`, `js/ui/keypad.js`, `js/ui/board.js`, `tests/tv-codes.test.js`

**Interfaces:**
- Consumes: `buildPlayerLink`, `buildChapterLink`, `renderQr`, `isSymbolSet`, `normalizeDigits`, `CODE_ORDER`.
- Produces: `acceptCode(stage: 'registry' | 'ch5' | 'proof', input: string[] | string): { ok: boolean }` ; `createBoard(store): { discover(id: string): void, render(el: HTMLElement): void }` (tableau d'enquête : documents, symboles, témoignages, suspects, codes, cadeaux retrouvés).

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptCode } from '../js/pages/tv.js';
test('registre : les 5 symboles dans n’importe quel ordre', () =>
  assert.equal(acceptCode('registry', ['gift','tree','star','bell','snowflake']).ok, true));
test('code du chapitre 5 : 56431, saisie tolérante', () => {
  assert.equal(acceptCode('ch5', '5 6 4 3 1').ok, true);
  assert.equal(acceptCode('ch5', '56432').ok, false);
});
```

- [ ] **Step 2: Lancer, échec attendu**

Run: `npm test`. Expected: FAIL. (`tv.js` doit exporter `acceptCode` sans toucher au DOM à l'import.)

- [ ] **Step 3: Implémenter `acceptCode` et le reste**

- Mur de 5 QR codes, un par prénom, avec le prénom en grand ; puis le QR du chapitre en cours ; le clavier à l'écran (chiffres et symboles en images, utilisable à la souris et au clavier physique).
- Mise en page 1920×1080, marge de sécurité de 5 % (variable CSS `--safe`), grandes polices, pas de `:hover`, états lisibles de loin.
- Le tableau d'enquête ne dévoile jamais une solution ni un cadeau à l'avance.

- [ ] **Step 4: Les tests passent, puis vérification sur la TV**

Run: `npm test`. Expected: PASS. Brancher le PC sur la TV en HDMI et ouvrir `index.html`. Expected : rien n'est coupé sur les bords, les QR sont scannables depuis le canapé.

- [ ] **Step 5: Commit**

`git add . && git commit -m "feat: écran commun TV" && git push`

---

### Task 10: Chapitre 1, les badges

**Files:**
- Create: `js/missions/ch1-charly.js`, `ch1-lou.js`, `ch1-terry.js`, `ch1-celine.js`, `ch1-johan.js`, images dans `assets/img/symbols/` et `assets/img/scenes/`, audio dans `assets/audio/`
- Modify: `data/missions.js`, `data/assets.js`

**Interfaces:**
- Consumes: `MISSIONS`, `binaryToText`, `isCorrectOrder`, `isInsideHotspot`, `createAudioPlayer`, `img`.
- Produces: pour chaque mission, `mount(el: HTMLElement, ctx: { mission: Mission, state, audio, done(result: { symbol?: string, digit?: number }): void }): void`. À la réussite, la page affiche le symbole en grand (image) et le joueur le donne à la TV.

- [ ] **Step 1: Ajouter les données au contenu (retirer `draft` quand c'est écrit)**

- Charly : 6 images, deux identiques à trouver ; puis son symbole `star` en grand avec une petite animation (environ une minute). Voix : consigne, félicitation, 3 aides.
- Lou : « code des lutins » : décoder 6 pictogrammes avec une clé (9 signes, 3 leurres), message à lire de droite à gauche, mot `CLOCHE`, symbole `bell` (relevé de difficulté demandé par Léo).
- Terry : `01001110 01000101 01001001 01000111 01000101`, réponse `neige`, symbole `snowflake` ; carte de rappel dépliable avec les puissances de 2 (128, 64, 32, 16, 8, 4, 2, 1) et l'exemple `01000001` = 65 = A, A=65 à Z=90.
- Céline : lettre du Père Noël à comparer à sa fiche d'identité : 3 phrases sur 8 la contredisent, symbole `tree`. Les contradictions demandent une déduction (lieu, calcul des rennes, heure) et la lettre contient des pièges cohérents (voir Task 10b).
- Johan : mot caché dans 6 notes (B A G A G E = `BAGAGE`), chaque note est une lettre ; il compare à un clavier de référence do-si, symbole `gift`.

- [ ] **Step 2: Implémenter les cinq modules `mount`**

Les validations passent par `createTapGuard(400)`. Aucune étape ne demande à Charly de lire.

- [ ] **Step 3: Vérification manuelle**

Parcourir le chapitre sur 5 appareils (ou 5 onglets avec des identités différentes) et saisir les 5 symboles à la TV. Expected : `acceptCode('registry', …)` ouvre le registre ; la mission de Charly se termine en une minute environ ; les autres doivent regarder l'écran de Charly pour avoir son symbole.

- [ ] **Step 4: Commit**

`git add . && git commit -m "feat: chapitre 1, les badges" && git push`

---

### Task 10b: Reprise du chapitre 1, lettre de Céline et ordre des symboles

Retours de Léo : Lou et Johan sont validés. Céline : « beaucoup trop évident, il suffit de lire l'énoncé et les phrases déjà trouvées » ; elle doit réfléchir un peu, sans plus (première épreuve, adulte). Question : « comment sait-on à quelle position mettre le symbole sur l'écran principal ? »

**Décisions :**
- La lettre de Céline ne se résout plus par ressemblance de mots. Chaque phrase fausse demande une déduction, et deux phrases justes ressemblent à des erreurs (pièges). Difficulté visée : 3 à 5 minutes, aides à 2, 4 et 6 minutes.
- Ordre des symboles : il reste libre (aucun joueur ne connaît sa place dans la suite). Ce qui manquait, c'est de le dire : la TV l'affiche, la page du joueur aussi, et le clavier refuse de poser deux fois le même symbole. Le code à chiffres du chapitre 5 a, lui, un ordre fixe, déjà expliqué par « Ton chiffre : N, place k » (Task 13). Alternative écartée : numéroter les symboles de 1 à 5, ce qui ajoute une règle à retenir pour un gain nul.

**Files:**
- Modify: `data/missions.js` (mission `ch1-celine`), `js/missions/ch1-celine.js` (inchangé si les champs `sheet`, `letter`, `hints` gardent leur forme), `js/ui/keypad.js`, `js/pages/tv.js`, `js/ui/mission-host.js`, `css/tv.css`
- Test: `tests/missions-ch1.test.js`, `tests/tv-codes.test.js`, `tests/smoke.test.js`

**Interfaces:**
- Consumes: `isSymbolSet`, `mountKeypad`, `pushValue`, `createTapGuard`.
- Produces:
  - `ch1-celine.letter: { id: string, text: string, wrong: boolean, contradicts?: number, trap?: true }[]` (le champ `trap` marque une phrase juste qui ressemble à une erreur).
  - `pushValue(values: string[], v: string, max: number, unique = false): string[]` : avec `unique = true`, un symbole déjà présent est ignoré. `mountKeypad(container, { mode, symbols, max, submit, onOk, unique })` transmet `unique`.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `tests/missions-ch1.test.js`, remplacer le test « le calcul des rennes est cohérent » par :

```js
test('Céline : la fiche dit neuf rennes ; la phrase fausse en compte huit avec Rudolph, la phrase piège huit plus Rudolph', () => {
  const c = m('ch1-celine');
  assert.ok(c.sheet.some((l) => /neuf rennes/.test(l)));
  assert.ok(c.letter.some((x) => x.wrong && /huit rennes, Rudolph compris/.test(x.text)));
  assert.ok(c.letter.some((x) => x.trap && /huit rennes/.test(x.text) && /Rudolph en plus/.test(x.text)));
});
test('Céline : aucune phrase fausse ne répète les mots de la fiche, et au moins 2 pièges justes', () => {
  const c = m('ch1-celine');
  const lieu = c.letter.find((x) => x.wrong && x.contradicts === 0);
  assert.ok(!/Pôle|Nord|Sud/.test(lieu.text));              // le lieu se déduit (Antarctique, manchots)
  const heure = c.letter.find((x) => x.wrong && x.contradicts === 2);
  assert.ok(!/minuit|nuit/.test(heure.text));               // l'heure se déduit (20 h)
  assert.ok(c.letter.filter((x) => x.trap).length >= 2);
  assert.ok(c.letter.filter((x) => x.trap).every((x) => !x.wrong));
});
```

Dans `tests/tv-codes.test.js` :

```js
test('clavier de symboles : un symbole déjà posé est ignoré (unique)', () => {
  assert.deepEqual(pushValue(['star'], 'star', 5, true), ['star']);
  assert.deepEqual(pushValue(['star'], 'bell', 5, true), ['star', 'bell']);
  assert.deepEqual(pushValue(['1'], '1', 5), ['1', '1']);   // chiffres : doublon permis
});
```

Dans `tests/smoke.test.js` (ou le test de rendu existant) : la page d'un détective ayant réussi sa mission de chapitre 1 contient le texte « L’ordre n’a pas d’importance » ; la TV au chapitre 1 contient « dans n’importe quel ordre ».

- [ ] **Step 2: Lancer `npm test`**

Run: `npm test`. Expected: FAIL (nouveaux textes de lettre, `unique` et messages absents).

- [ ] **Step 3: Réécrire la mission `ch1-celine` dans `data/missions.js`**

Fiche (`sheet`, 6 lignes, indices 0 à 5) : 0 « Il habite au Pôle Nord. » ; 1 « Il a neuf rennes en tout, Rudolph compris. » ; 2 « Il distribue les cadeaux entre minuit et six heures, dans la nuit du 24 au 25 décembre. » ; 3 « Il a une barbe blanche et un manteau rouge. » ; 4 « Il écrit toujours à la plume, avec de l’encre. » ; 5 « Ses lutins fabriquent les jouets toute l’année. »

Lettre (`letter`, 8 phrases) :

| id | texte | wrong | remarque |
|---|---|---|---|
| l1 | « Je vous écris depuis mon chalet, perdu parmi les manchots et les icebergs de l’Antarctique. » | oui, `contradicts: 0` | déduction : manchots et Antarctique = Pôle Sud |
| l2 | « Mes huit rennes sont déjà harnachés, et Rudolph en plus attend son tour. » | non, `trap: true` | 8 + Rudolph = 9, cohérent |
| l3 | « Mes lutins n’ont pas pris un seul jour de congé depuis janvier. » | non, `trap: true` | ressemble à une erreur de durée, cohérent avec « toute l’année » |
| l4 | « Mon traîneau est tiré par huit rennes, Rudolph compris. » | oui, `contradicts: 1` | calcul : 8 en tout ≠ 9 |
| l5 | « Excusez mon écriture : ma plume a laissé des taches d’encre violette. » | non | |
| l6 | « Je serai chez vous le 24 à 20 h, avant même le dessert. » | oui, `contradicts: 2` | déduction : pas entre minuit et six heures |
| l7 | « Vous dormirez encore quand je glisserai vos cadeaux sous le sapin. » | non | |
| l8 | « Ma barbe est toute givrée, mais mon manteau rouge est prêt. » | non | |

Les textes de `l2` et `l4` doivent contenir exactement « huit rennes » et « Rudolph en plus » / « huit rennes, Rudolph compris » (les tests les cherchent). Le texte de `l6` reste sans « minuit » ni « nuit ».

Aides (`hints`, trois niveaux) : 1 « Pour chaque phrase, demande-toi si elle est compatible avec la fiche, pas si elle utilise les mêmes mots. » ; 2 « Une erreur concerne un lieu (quels animaux vivent où ?), une autre un calcul, une autre une heure. » ; 3 « Les trois phrases fausses sont les numéros 1, 4 et 6. »

Dans `js/missions/ch1-celine.js`, le texte d’intro ne change pas (« 3 erreurs ») et le calcul de `expected` reste `letter.filter(wrong)`.

- [ ] **Step 4: Implémenter l’ordre libre, expliqué**

`pushValue(values, v, max, unique = false)` dans `js/ui/keypad.js` ; `mountKeypad` accepte `unique` et le passe à `pushValue`. `js/pages/tv.js`, chapitre 1 : passer `unique: true` et ajouter sous le titre la ligne `el('p', { class: 'muted' }, 'Posez les 5 symboles dans n’importe quel ordre.')`. `js/ui/mission-host.js` : sous « Montre ce symbole à l’écran commun. » ajouter « L’ordre n’a pas d’importance. » quand la mission porte un `symbol`. Pas de numéro de place sur les cases du clavier de la TV.

- [ ] **Step 5: Tests, audit et vérification manuelle**

Run: `npm test`. Expected: PASS (tous les tests, dont les nouveaux). Dans le navigateur (Playwright), sur `?p=celine&c=1` : sélectionner l1, l4, l6 réussit et affiche le symbole `tree` ; sélectionner l2 avec l1 et l4 est refusé ; l'audit mobile (12 formats) ne signale aucun débordement. Sur la TV, appuyer deux fois sur `star` ne remplit qu’une case.

- [ ] **Step 6: Commit**

`git add . && git commit -m "feat: lettre de Céline plus fine, ordre des symboles expliqué" && git push`

---

### Task 11: Chapitre 2, le registre qui bugue

**Décision (Léo) :** le chapitre 1 reste tel quel (les 5 symboles ouvrent le registre). Au chapitre 2, Charly n'ouvre donc pas le registre : son moment de héros est de retrouver le cadeau parmi 4 grandes images, puis il reçoit l'image de sa cachette.

**Files:**
- Create: `js/lib/glitch.js`, `js/lib/alibis.js`, `js/missions/ch2-terry.js`, `ch2-celine-johan.js` (logique partagée), `ch2-celine.js`, `ch2-johan.js` (réexportent `mount`), `ch2-lou.js`, `ch2-charly.js`, `assets/img/scenes/hideout-charly.svg`
- Modify: `data/missions.js`, `data/config.js` (`PROOFS.studio = ['417']`), `data/assets.js`, `js/ui/keypad.js` (`onOk(result)`), `js/pages/tv.js` (saisie des preuves au chapitre 2), `js/ui/mission-host.js` (`rewardText`, `rewardImage`), `css/base.css`, `css/mobile.css`
- Test: `tests/missions-ch2.test.js`

**Interfaces:**
- `cleanGlitch(text: string): string` : retire `# % § & @ $` et réduit les espaces.
- `hasSolidAlibi(t: { from: number, to: number, witness: boolean }, hour: number): boolean` : couvre l'heure ET un témoin.
- `solidAlibis(testimonies, hour): string[]` : identifiants des lutins à alibi solide.
- Mission : `rewardText?: string`, `rewardImage?: string` (affichés à la réussite).
- `mountKeypad(..., { onOk(result) })` : reçoit l'objet retourné par `submit`.
- `acceptCode('proof', { id: 'alibi22h' | 'studio', answer })`.

- [ ] **Step 1: Tests qui échouent** (`tests/missions-ch2.test.js`) : bruit retiré, heure 22 parmi les leurres 21 et 23 ; alibis solides à 22 h = `sauveteur` (Céline) et `coiffeur` (Johan), égaux à `EVIDENCES.alibi22h.clears`, et différents à 21 h 15 ; Lou : séquence de 3 notes, preuve `studio` = `417` ; Charly : une seule bonne image, aucun texte, voix seulement ; chaque mission du chapitre 2 a son module ; la TV accepte `studio`/`alibi22h` et refuse les autres.
- [ ] **Step 2: Implémenter** les modules et la saisie TV (clavier de 3 chiffres, deux preuves, puis « Le registre est réparé » et passage au chapitre 3).
- [ ] **Step 3: Vérification** : `npm test`, parcours Playwright des 5 missions, audit mobile, vérifier que rien ne dépasse à 320 px.
- [ ] **Step 4: Commit** : `git add . && git commit -m "feat: chapitre 2, le registre qui bugue" && git push`

---

### Task 12: Chapitre 3, les traces et kit d'impression

**Décisions (Léo) :** l'enveloppe est cachée au rez-de-chaussée (un indice sur la TV désigne la pièce) ; les empreintes ne décident rien (duel technicien contre Pompon jusqu'au chapitre 6) ; Charly a une mission facultative « pièce mystérieuse », reprise par Terry s'il a quitté le jeu. Les détails ci-dessous (cartes, bandes, écarts de temps, codes) sont la proposition de Claude, à valider par Léo.

**Files:**
- Create: `data/ch3.js` (pièce de l'enveloppe et énigmes, zone de l'objet, semelles, chronologies, bandes), `js/lib/soles.js`, `js/lib/timeline.js`, `js/ui/order-board.js`, `js/missions/ch3-lou.js`, `ch3-chrono.js` (réexporté par `ch3-terry.js`, `ch3-celine.js`, `ch3-johan.js`), `ch3-charly.js` (réexporté par `ch3-terry-botte.js`), `print.html`, `js/pages/print.js`, `css/print.css`, `assets/img/scenes/mystery-room.svg`, `boot.svg`, `assets/img/silhouettes/*.svg` (5)
- Modify: `data/missions.js`, `data/config.js` (`PRINTS_CODE`, `PLANNING_CODE`, `CHAPTER_PROOFS`), `data/suspects.js` (`empreintes` et `planning` : `clears: []`, `marks`), `data/assets.js`, `data/voices.js`, `data/material.js`, `js/pages/tv.js` (deux preuves au chapitre 3, énigme de l'enveloppe), `js/ui/board.js` (pistes), `js/lib/answers.js`, `js/pages/admin.js` (lien vers `print.html`)
- Test: `tests/soles.test.js`, `tests/missions-ch3.test.js`

**Interfaces:**
- `soleSvg(sole: { toe, studs, notch, band }): string`, `sameSole(a, b)`, `differences(a, b): string[]`, `matchingSuspects(target, soles): string[]`.
- `resolveTimes(clues): Record<string, number>` : indices `{ kind: 'at', event, at }` ou `{ kind: 'shift', from, to, minutes }`, `orderOf(times): string[]`.
- `mountOrderBoard(container, { items: { id, label }[] }): { order(): string[], count: number }`.
- Preuves TV : `acceptCode('proof', { id: 'empreintes' | 'planning', answer })`. `CHAPTER_PROOFS = { 2: [...], 3: ['empreintes', 'planning'] }`.

- [x] **Step 1: Tests qui échouent** : deux cartes identiques à l'empreinte et trois leurres à un détail près ; chaque chronologie a une seule heure par événement, chaque indice est indispensable, la bande, les aides et la page disent la même chose ; la bande de Johan est dans la botte ; la zone de l'objet est assez grande pour Charly ; les deux preuves TV ; le tableau d'enquête marque deux pistes sans écarter personne.
- [x] **Step 2: Implémenter** missions, TV, images, voix, kit d'impression.
- [x] **Step 3: Vérification** : `npm test` (134 réussis), parcours Playwright des 5 joueurs et de la TV, aucun dépassement à 320, 768 et 844×390 px, TV 1920×1080 sans débordement.
- [ ] **Step 4: Commit** : à faire par Léo (`git add . && git commit -m "feat: chapitre 3 et kit d'impression" && git push`). Il reste à imprimer `print.html`, cacher l'enveloppe et la botte, et jouer le chapitre sans Charly.

---

### Task 13: Chapitre 4, les archives

**Files:**
- Create: `js/missions/ch4-terry.js`, `ch4-celine.js`, `ch4-johan.js`, `ch4-lou.js`, `ch4-assistant.js`, images et audio
- Modify: `data/missions.js`, `data/assets.js`

**Interfaces:**
- Consumes: `caesarShift`, `findCaesarShift`, `solveGrid`, `isCorrectOrder`, `createSequence`, `checkTaps`, `playbackIntervalMs`, `ROUND_LENGTHS`.
- Produces: chaque mission livre `digit` selon `MISSIONS` (Charly 5, Lou 6, Terry 4, Céline 3, Johan 1). Chaque page affiche « Ton chiffre : N, place k » (k selon `CODE_ORDER`).

- [ ] **Step 1: Contenu**

- Terry : message chiffré `XBHAYL` (décalage 7, clair : `QUATRE`) ; un mot connu chiffré dans le dossier : `UVLS` pour `NOEL`. Aide-mémoire dépliable (décalage 3 : `CHAT` devient `FKDW`) et consigne : « Trouve le décalage. Un mot connu est chiffré dans le dossier : compare-le à l'original. »
- Céline : la grille de la Task 6 (4 rennes, 4 soins, 5 indices) en tableau tactile ✗/✓ ; le soin du premier renne donne son chiffre (masque 1, brushing 2, massage 3, vernis 4), soit 3 ; aide-mémoire dépliable avec l'exemple 3×3 Alice/Bob/Chloé.
- Johan : quatre extraits d'une même mélodie à écouter et remettre dans l'ordre ; le chiffre est affiché sur le dernier extrait.
- Lou (héroïne) : jeu façon Simon, 4 pastilles colorées avec un son chacune, 3 manches de 3, 4 puis 5 notes, rejeu sans punition, rythme plus lent après 2 erreurs ; la réussite affiche un mot-code que Lou donne aux autres pour ouvrir leurs dossiers, puis son chiffre. Vers 30 min, un écran « cadeau » montre l'image de la cachette à l'étage, puis « Je continue » (petit rôle d'assistant du lutin) ou « Je quitte » (code de sortie). Les sons sont originaux.
- Assistant de Charly : courte mission en images donnant le chiffre 5 ; déléguée à Terry si Charly a quitté.

- [ ] **Step 2: Implémenter les modules**

Les appuis sont protégés par `createTapGuard` ; les appuis pendant la lecture de la séquence de Simon sont ignorés.

- [ ] **Step 3: Vérification manuelle**

Jouer le chapitre avec et sans Charly. Expected : on obtient toujours cinq chiffres, la TV accepte `56431`, Lou peut échouer deux fois puis réussir sans blocage.

- [ ] **Step 4: Commit**

`git add . && git commit -m "feat: chapitre 4, les archives" && git push`

---

### Task 14: Chapitres 5 et 6, carte, accusation, énigmes finales, cadeaux

**Files:**
- Create: `js/missions/ch6-accusation.js`, `ch6-final-terry.js`, `ch6-final-celine.js`, `ch6-final-johan.js`, `js/ui/cave.js`, images et audio
- Modify: `js/pages/tv.js`, `js/pages/detective.js`, `data/missions.js`, `data/assets.js`

**Interfaces:**
- Consumes: `acceptCode`, `remainingSuspects`, `isCorrectOrder`, `parseLink` (`final`).
- Produces: la TV affiche la carte du Pôle Nord après `acceptCode('ch5', …)` (sous-sol verrouillé) ; l'accusation attend les 5 preuves (`alibi22h`, `studio`, `empreintes`, `symbole`, `melodie`) saisies à la TV et calcule `remainingSuspects` ; quand il ne reste que `pompon`, l'aveu audio se lance et le déblocage des énigmes finales a lieu ; `?f=cave` ouvre l'écran final « Atelier secret ».

- [ ] **Step 1: Contenu**

- Chaque détective a sa preuve à donner : l'heure, les empreintes, le symbole, les alibis, la mélodie.
- Les trois énigmes finales (Terry, Céline, Johan) utilisent le moteur d'ordre déjà écrit (`isCorrectOrder`), avec des contenus thématiques : Terry, les étapes d'un niveau de jeu ; Céline, les étapes d'un soin ; Johan, les parties d'un morceau. Chacune se termine par l'image de la cachette du cadeau à l'étage. Contenu en `draft: true` tant que Léo ne l'a pas validé.
- Aveu de Pompon : audio tendre (voix à choisir). Écran final avec les deux cadeaux bonus.

- [ ] **Step 2: Implémenter**

- [ ] **Step 3: Vérification manuelle**

Simuler du chapitre 5 à la fin avec le QR `?f=cave` collé sur la porte du sous-sol. Expected : l'accusation exige bien les cinq preuves, la TV ne dévoile aucun cadeau avant l'aveu, l'écran final s'ouvre depuis n'importe quel téléphone.

- [ ] **Step 4: Commit**

`git add . && git commit -m "feat: chapitres 5 et 6" && git push`

---

### Task 15: Page admin et diagnostics

**Files:**
- Create: `admin.html`, `js/pages/admin.js`, `js/lib/diagnostics.js`, `tests/diagnostics.test.js`

**Interfaces:**
- Consumes: `MISSIONS`, `EXIT_CODE`, `createGameState`, `parseLink`, `createAudioPlayer`, `renderQr`.
- Produces: `runDiagnostics(env: { storage: Storage | null, width: number, height: number, canPlayAudio: boolean }): { name: string, ok: boolean, detail: string }[]` (pure, testable). La page affiche : toutes les réponses et aides, le code de sortie, un bouton « Remise à zéro » avec confirmation dans la page, et la section de test : stockage, son, QR, simulation d'un chapitre sur cet appareil, taille d'écran.

- [ ] **Step 1: Écrire les tests qui échouent**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { runDiagnostics } from '../js/lib/diagnostics.js';
const ok = { storage: { getItem() { return null; }, setItem() {}, removeItem() {} }, width: 1920, height: 1080, canPlayAudio: true };
test('tout va bien sur une TV 1920×1080', () => assert.ok(runDiagnostics(ok).every(r => r.ok)));
test('stockage indisponible détecté', () => assert.equal(runDiagnostics({ ...ok, storage: null }).find(r => r.name === 'stockage').ok, false));
test('écran trop petit pour la TV signalé', () => assert.equal(runDiagnostics({ ...ok, width: 1024, height: 600 }).find(r => r.name === 'écran').ok, false));
```

- [ ] **Step 2: Lancer, échec attendu, puis implémenter, puis les tests passent**

Run: `npm test`. Expected: FAIL puis PASS. Seuil de l'écran : largeur au moins 1280 px.

- [ ] **Step 3: Construire la page**

- [ ] **Step 4: Vérification manuelle**

Ouvrir `admin.html` sur le PC branché à la TV et sur un téléphone. Expected : toutes les vérifications sont au vert ; le bouton de remise à zéro demande une confirmation dans la page (pas de `confirm()`).

- [ ] **Step 5: Commit**

`git add . && git commit -m "feat: page admin et diagnostics" && git push`

---

### Task 16: Répétition générale

**Files:**
- Modify: ce qui se révèle faux à l'essai

**Interfaces:**
- Consumes: tout le site.

- [ ] **Step 1: Contrôle de livraison**

Run: `npm run release-check`. Expected : aucune mission `draft`, aucun fichier d'image ou d'audio manquant, aucun emoji dans l'interface. Corriger ce qui reste.

- [ ] **Step 2: Essai complet**

Avec le PC sur la TV, cinq appareils et un chronomètre, jouer toute la partie une fois (Léo fait le meneur et monte avec « Charly »). Noter : durée, moments d'attente, énigmes trop dures ou trop faciles, textes confus, sons qui se superposent.

- [ ] **Step 3: Vérifier la liste de la spec**

Personne ne reste inactif ; Charly réussit ses missions sans aide d'un adulte ; la durée est acceptable ; aucun cadeau n'est révélé trop tôt ; les QR et les pages individuelles fonctionnent ; le déroulé se comprend sans explications permanentes.

- [ ] **Step 4: Corriger, puis étiqueter**

`git commit -m "fix: ajustements de la répétition"`, puis `git tag v1.0-noel && git push --tags`. Vérifier l'URL GitHub Pages sur tous les appareils la veille.
