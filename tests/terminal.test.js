import test from 'node:test';
import assert from 'node:assert/strict';
import { TERMINAL } from '../data/ch6-terminal.js';
import { createShell, plain } from '../js/lib/terminal.js';

const text = (r) => r.lines.map(plain).join('\n');
const shell = () => createShell(TERMINAL);
const run = (sh, ...lines) => lines.map((l) => sh.exec(l));

test('terminal : l’invite montre l’utilisateur, la machine et le dossier courant', () => {
  const sh = shell();
  assert.equal(sh.prompt(), 'terry@pompon-pc:~$ ');
  sh.exec('cd /atelier/hiver');
  assert.equal(sh.prompt(), 'terry@pompon-pc:/atelier/hiver$ ');
  sh.exec('cd ~/Documents');
  assert.equal(sh.prompt(), 'terry@pompon-pc:~/Documents$ ');
});
test('terminal : ls cache les fichiers cachés, ls -a les montre, ls -l donne le format long', () => {
  const sh = shell();
  assert.ok(!text(sh.exec('ls')).includes('.bashrc'));
  assert.ok(text(sh.exec('ls')).includes('LISEZMOI.txt'));
  assert.ok(text(sh.exec('ls -a')).includes('.bashrc'));
  assert.ok(text(sh.exec('ls -la')).includes('..'));
  assert.match(text(sh.exec('ls -l')), /^total \d+\ndrwxr-xr-x 2 terry terry 4096 Dec 24 \d\d:\d\d Documents/m);
  assert.equal(text(sh.exec('ls /')), 'atelier  bin  etc  home  tmp  usr  var');
});
test('terminal : les vraies erreurs de bash, d’ls, de cat et de cd', () => {
  const sh = shell();
  assert.equal(text(sh.exec('foo')), 'bash: foo: command not found');
  assert.equal(text(sh.exec('cd nope')), 'bash: cd: nope: No such file or directory');
  assert.equal(text(sh.exec('cd LISEZMOI.txt')), 'bash: cd: LISEZMOI.txt: Not a directory');
  assert.equal(text(sh.exec('cd a b')), 'bash: cd: too many arguments');
  assert.equal(text(sh.exec('cat nope.txt')), 'cat: nope.txt: No such file or directory');
  assert.equal(text(sh.exec('cat Documents')), 'cat: Documents: Is a directory');
  assert.equal(text(sh.exec('ls nope')), "ls: cannot access 'nope': No such file or directory");
  assert.match(text(sh.exec('ls -z')), /^ls: invalid option -- 'z'\nTry 'ls --help'/);
  assert.equal(text(sh.exec('tree')), 'bash: tree: command not found');
  assert.equal(text(sh.exec('./x')), 'bash: ./x: No such file or directory');
  assert.equal(text(sh.exec('Ls')), 'bash: Ls: command not found', 'les noms de commandes sont sensibles à la casse');
  assert.equal(text(sh.exec('cat livre_cadeaux')), 'cat: livre_cadeaux: No such file or directory');
});
test('terminal : le disque est en lecture seule, sudo est refusé', () => {
  const sh = shell();
  assert.equal(text(sh.exec('rm LISEZMOI.txt')), "rm: cannot remove 'LISEZMOI.txt': Read-only file system");
  assert.equal(text(sh.exec('mkdir x')), "mkdir: cannot create directory 'x': Read-only file system");
  assert.equal(text(sh.exec('touch x')), "touch: cannot touch 'x': Read-only file system");
  assert.equal(text(sh.exec('echo bonjour > x.txt')), 'bash: x.txt: Read-only file system');
  assert.match(text(sh.exec('sudo ls')), /terry is not in the sudoers file/);
  assert.ok(!text(sh.exec('ls')).includes('x.txt'));
});
test('terminal : cd (relatif, absolu, .., ~, -, sans argument) et pwd', () => {
  const sh = shell();
  assert.equal(text(sh.exec('pwd')), '/home/terry');
  sh.exec('cd Documents/brouillons'); assert.equal(sh.cwd(), '/home/terry/Documents/brouillons');
  sh.exec('cd ../..'); assert.equal(sh.cwd(), '/home/terry');
  sh.exec('cd /atelier'); assert.equal(text(sh.exec('pwd')), '/atelier');
  assert.equal(text(sh.exec('cd -')), '/home/terry');
  sh.exec('cd /atelier'); sh.exec('cd'); assert.equal(sh.cwd(), '/home/terry');
  sh.exec('cd /'); sh.exec('cd ..'); assert.equal(sh.cwd(), '/', 'on ne remonte pas au-dessus de la racine');
  sh.exec('cd ~/Images'); assert.equal(sh.cwd(), '/home/terry/Images');
});
test('terminal : cat, head, tail, wc, grep, find, echo, variables, jokers, tubes', () => {
  const sh = shell();
  assert.match(text(sh.exec('cat LISEZMOI.txt')), /^Salut Terry !\n\nC’est Pompon/);
  assert.equal(text(sh.exec('head -n 1 LISEZMOI.txt')), 'Salut Terry !');
  assert.equal(text(sh.exec('tail -1 LISEZMOI.txt')), 'Bon courage, détective !');
  assert.match(text(sh.exec('wc -l LISEZMOI.txt')), /^14 LISEZMOI.txt$/);
  assert.equal(text(sh.exec('echo $USER "a   b" ~')), 'terry a   b /home/terry');
  assert.equal(text(sh.exec('ls Documents/*.txt')), 'Documents/courses_noel.txt  Documents/excuses.txt  Documents/liste_cadeaux.txt');
  assert.equal(text(sh.exec('cat Documents/ex*')), text(sh.exec('cat Documents/excuses.txt')));
  assert.equal(text(sh.exec('ls Documents | grep exc')), 'excuses.txt');
  assert.equal(text(sh.exec('ls /atelier | wc -l')), '5');
  assert.match(text(sh.exec('find /atelier -name "*.txt" -type f | head -2')), /^\/atelier\/automne\/notes.txt\n\/atelier\/ete\/notes.txt$/);
  assert.equal(text(sh.exec('grep -c erreur Documents/liste_cadeaux.txt')), '0');
  assert.equal(text(sh.exec('grep -ic erreur Documents/liste_cadeaux.txt')), '7');
  assert.equal(text(sh.exec('echo a; echo b && echo c || echo d')), 'a\nb\nc');
  assert.equal(text(sh.exec('false_cmd || echo secours')), 'bash: false_cmd: command not found\nsecours');
  assert.match(text(sh.exec('echo "pas fermé')), /unexpected EOF/);
  assert.match(text(sh.exec('| ls')), /syntax error near unexpected token `\|'/);
});
test('terminal : l’historique garde les commandes, clear efface l’écran, exit rouvre une session', () => {
  const sh = shell();
  run(sh, 'ls', 'pwd');
  assert.match(text(sh.exec('history')), /1  ls\n\s+2  pwd\n\s+3  history/);
  assert.equal(sh.exec('clear').clear, true);
  sh.exec('cd /atelier'); sh.exec('exit'); assert.equal(sh.cwd(), '/home/terry');
});
test('terminal : les symboles typographiques des téléphones (— – “ ”) sont compris', () => {
  const sh = shell();
  assert.ok(text(sh.exec('ls —all')).includes('.bashrc'));
  assert.equal(text(sh.exec('echo “bonjour”')), 'bonjour');
});
test('terminal : la complétion avec Tab', () => {
  const sh = shell();
  assert.equal(sh.complete('cd Doc').line, 'cd Documents/');
  assert.equal(sh.complete('cat LIS').line, 'cat LISEZMOI.txt ');
  assert.deepEqual(sh.complete('cat M').options, []);
  assert.equal(sh.complete('cd /at').line, 'cd /atelier/');
  assert.ok(sh.complete('ls -a .b').options.length >= 2);
  // Tab ne complète jamais une commande, ni après un | ou un ;
  assert.deepEqual(sh.complete('wh'), { line: 'wh', options: [], base: '' });
  assert.equal(sh.complete('ca').line, 'ca');
  assert.equal(sh.complete('ls | gr').line, 'ls | gr');
  assert.equal(sh.complete('ls; ca').options.length, 0);
});

// ---- l'énigme elle-même ----
test('énigme : le message caché existe, n’est pas visible avec ls, et se trouve par les chemins normaux', () => {
  const sh = shell();
  assert.ok(!sh.isFound());
  for (const l of ['cat LISEZMOI.txt', 'cd /atelier', 'ls', 'cat plan.txt', 'cd hiver', 'ls', 'cd decembre', 'ls', 'cat 24.txt']) sh.exec(l);
  assert.ok(!sh.isFound(), 'lire 24.txt ne suffit pas');
  assert.ok(!text(sh.exec('ls')).includes('message'), 'sans -a, le message reste invisible');
  assert.ok(text(sh.exec('ls -a')).includes('.message_de_pompon.txt'));
  const r = sh.exec('cat .message_de_pompon.txt');
  assert.ok(r.found && sh.isFound());
  assert.match(text(r), /ton cadeau est caché\nà l’étage/);
});
test('énigme : le message peut aussi être lu par grep -r, head, tail ou un chemin complet (vrais raccourcis de pro)', () => {
  for (const cmd of ['cat /atelier/hiver/decembre/.message_de_pompon.txt', 'head /atelier/hiver/decembre/.message_de_pompon.txt', 'tail /atelier/hiver/decembre/.message_de_pompon.txt', 'grep -r Bravo /atelier']) {
    const sh = shell();
    assert.ok(sh.exec(cmd).found, cmd);
  }
});
test('énigme : l’historique du terminal ne contient pas le chemin de la solution', () => {
  const sh = shell();
  const history = text(sh.exec('cat .bash_history'));
  for (const spoil of ['atelier', 'hiver', 'decembre', 'message_de_pompon', 'plan.txt']) assert.ok(!history.includes(spoil), spoil);
});
test('énigme : find, ls et les autres fichiers ne déclenchent pas la réussite', () => {
  const sh = shell();
  for (const cmd of ['find / -name ".*"', 'ls -aR /atelier', 'cat Documents/liste_cadeaux.txt', 'grep -r Terry /home', 'cat .bash_history', 'cat /atelier/hiver/decembre/24.txt']) assert.ok(!sh.exec(cmd).found, cmd);
});
test('énigme : le message n’est pas au même endroit que les autres fichiers « notes.txt » (pas de piste facile)', () => {
  const sh = shell();
  for (const l of ['cat /atelier/printemps/notes.txt', 'cat /atelier/ete/notes.txt', 'cat /atelier/automne/notes.txt', 'cat /atelier/hiver/janvier/vacances.txt', 'cat /atelier/hiver/decembre/25.txt']) assert.ok(!sh.exec(l).found, l);
});
test('énigme : tout le texte est sans emoji et chaque fichier du parcours a un nom sans espace ni accent', () => {
  const emoji = /\p{Extended_Pictographic}/u;
  const names = []; const texts = [];
  const visit = (node) => { for (const [k, v] of Object.entries(node)) { names.push(k); if (typeof v === 'string') texts.push(v); else visit(v); } };
  visit(TERMINAL.fs);
  for (const n of names) assert.match(n, /^[A-Za-z0-9_.-]+$/, n);
  for (const x of texts) assert.ok(!emoji.test(x));
  for (const l of TERMINAL.banner) assert.ok(!emoji.test(l));
});
