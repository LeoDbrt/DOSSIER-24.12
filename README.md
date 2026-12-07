# Le Grand Jeu de Noël

Enquête interactive de Noël pour cinq joueurs (site statique, GitHub Pages).

- `npm test` : lance les tests (Node 20+)
- `npm run serve` : serveur local (puis ouvrir http://localhost:3000)
- `npm run release-check` : liste ce qui reste à finir avant le jour J
- Plan : `docs/superpowers/plans/2026-12-06-grand-jeu-de-noel.md`
- Spécification : `docs/spec.md`

## Publier sur GitHub Pages

1. Dans ce dossier : `git init`, `git add .`, `git commit -m "Premier commit"`.
2. Créer un dépôt public `grand-jeu-noel` sur GitHub, puis `git remote add origin <url>` et `git push -u origin main`.
3. Settings → Pages → « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Le site est à `https://<utilisateur>.github.io/grand-jeu-noel/`.
