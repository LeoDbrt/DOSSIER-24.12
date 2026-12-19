// Faux terminal Linux (bash) : un système de fichiers en lecture seule et les commandes de base, avec leurs vraies erreurs.
// Le moteur ne touche pas à la page : exec(ligne) renvoie des lignes à afficher. Les tests le vérifient sans navigateur.
//
// Commandes : ls cd pwd cat head tail wc grep find echo whoami hostname date uname history clear help man exit sudo,
// plus les commandes qui échouent proprement parce que le disque est en lecture seule (rm, mkdir, touch, cp, mv, chmod...).
// Syntaxe : guillemets, ~, $VAR, jokers (* ?), tubes (|), ; && ||, redirections (refusées : lecture seule).

const isDir = (n) => typeof n === 'object' && n !== null;
const COMMANDS = ['cat', 'cd', 'clear', 'date', 'echo', 'exit', 'find', 'grep', 'head', 'help', 'history', 'hostname', 'ls', 'man', 'pwd', 'sudo', 'tail', 'uname', 'wc', 'whoami'];
const READ_ONLY = { rm: 'remove', mkdir: 'create directory', rmdir: 'remove', touch: 'touch', cp: 'create regular file', mv: 'move', chmod: 'change permissions of', chown: 'change ownership of', ln: 'create link' };
const MSG = { ENOENT: 'No such file or directory', ENOTDIR: 'Not a directory', EISDIR: 'Is a directory' };

const collator = new Intl.Collator('en', { sensitivity: 'base', ignorePunctuation: true, numeric: false });
const byName = (a, b) => collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
export const plain = (line) => (Array.isArray(line) ? line.map((s) => (typeof s === 'string' ? s : s.t)).join('') : line);
const textLines = (s) => { const l = s.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
const globToRegex = (pat) => new RegExp(`^${pat.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);

export function createShell({ fs, user, host, home, target, banner = [] }) {
  const homeParts = home.split('/').filter(Boolean);
  let cwd = [...homeParts];
  let oldpwd = null;
  let found = false;
  const history = [];
  let lastStatus = 0;

  const joinPath = (parts) => `/${parts.join('/')}`;
  const walk = (p, base = cwd) => {
    const parts = p.startsWith('/') ? [] : [...base];
    let node = parts.reduce((n, s) => n[s], fs);
    for (const seg of p.split('/').filter((x) => x !== '' && x !== '.')) {
      if (!isDir(node)) return { ok: false, err: 'ENOTDIR' };
      if (seg === '..') { parts.pop(); node = parts.reduce((n, s) => n[s], fs); continue; }
      if (!Object.hasOwn(node, seg)) return { ok: false, err: 'ENOENT' };
      parts.push(seg); node = node[seg];
    }
    return { ok: true, parts, node };
  };
  const readFile = (parts, node) => { if (target && joinPath(parts) === target) found = true; return textLines(node); };
  const displayCwd = () => {
    const rel = cwd.length >= homeParts.length && homeParts.every((s, i) => cwd[i] === s);
    return rel ? (cwd.length === homeParts.length ? '~' : `~/${cwd.slice(homeParts.length).join('/')}`) : joinPath(cwd);
  };
  const prompt = () => `${user}@${host}:${displayCwd()}$ `;

  // ---- lecture de la ligne : mots, opérateurs, variables, jokers ----
  const env = () => ({ HOME: home, USER: user, LOGNAME: user, PWD: joinPath(cwd), HOSTNAME: host, SHELL: '/bin/bash', '?': String(lastStatus) });
  function tokenize(line) {
    const vars = env();
    const items = [];
    const n = line.length;
    let i = 0;
    const readVar = (at) => {
      if (line[at + 1] === '{') { const j = line.indexOf('}', at + 2); if (j > 0) return [vars[line.slice(at + 2, j)] ?? '', j + 1]; }
      const m = /^[A-Za-z_][A-Za-z0-9_]*|^\?/.exec(line.slice(at + 1));
      return m ? [vars[m[0]] ?? '', at + 1 + m[0].length] : ['$', at + 1];
    };
    while (i < n) {
      const ch = line[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '#') break;
      if ('|&;<>'.includes(ch)) {
        const two = line.slice(i, i + 2);
        const op = ['||', '&&', '>>'].includes(two) ? two : ch;
        if (op === '&' || op === '<') return { error: [`bash: syntax error near unexpected token \`${op}'`] };
        items.push({ op }); i += op.length; continue;
      }
      let w = ''; let glob = false;
      while (i < n && !' \t|&;<>'.includes(line[i])) {
        const c = line[i];
        if (c === "'") { const j = line.indexOf("'", i + 1); if (j < 0) return { error: ["bash: unexpected EOF while looking for matching `''", 'bash: syntax error: unexpected end of file'] }; w += line.slice(i + 1, j); i = j + 1; }
        else if (c === '"') {
          i++;
          for (;;) {
            if (i >= n) return { error: ['bash: unexpected EOF while looking for matching `"\'', 'bash: syntax error: unexpected end of file'] };
            if (line[i] === '"') { i++; break; }
            if (line[i] === '\\' && '"\\$`'.includes(line[i + 1] ?? '')) { w += line[i + 1]; i += 2; }
            else if (line[i] === '$') { const [v, j] = readVar(i); w += v; i = j; }
            else { w += line[i]; i++; }
          }
        }
        else if (c === '\\') { w += line[i + 1] ?? ''; i += 2; }
        else if (c === '$') { const [v, j] = readVar(i); w += v; i = j; }
        else if (c === '~' && w === '' && (i + 1 >= n || line[i + 1] === '/' || ' \t'.includes(line[i + 1]))) { w += home; i++; }
        else { if (c === '*' || c === '?') glob = true; w += c; i++; }
      }
      items.push({ w, glob });
    }
    return { items };
  }
  function expandGlob(word) {
    const slash = word.lastIndexOf('/');
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
    const base = word.slice(slash + 1);
    const dir = walk(dirPart === '' ? '.' : dirPart);
    if (!dir.ok || !isDir(dir.node)) return [word];
    const re = globToRegex(base);
    const hits = Object.keys(dir.node).filter((name) => re.test(name) && (!name.startsWith('.') || base.startsWith('.'))).sort(byName);
    return hits.length ? hits.map((h) => dirPart + h) : [word];
  }

  // ---- aides des commandes ----
  function parseOpts(args, allowed, cmd, longMap = {}) {
    const flags = new Set(); const rest = [];
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (a === '--') { rest.push(...args.slice(k + 1)); break; }
      if (a.startsWith('--')) {
        const f = longMap[a.slice(2)];
        if (!f) return { err: [`${cmd}: unrecognized option '${a}'`, `Try '${cmd} --help' for more information.`] };
        flags.add(f);
      } else if (a.startsWith('-') && a.length > 1) {
        for (const c of a.slice(1)) {
          if (!allowed.includes(c)) return { err: [`${cmd}: invalid option -- '${c}'`, `Try '${cmd} --help' for more information.`] };
          flags.add(c);
        }
      } else rest.push(a);
    }
    return { flags, rest };
  }
  const owner = (parts) => (parts[0] === 'atelier' ? 'pompon' : parts[0] === 'home' ? user : 'root');
  const stamp = (name) => { const h = hash(name); return `Dec 24 ${String(10 + (h % 9)).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}`; };
  const sizeOf = (node) => (isDir(node) ? 4096 : node.length);

  // ---- commandes : (ctx) => statut. ctx = { args, stdin, out(ligne), err(texte) } ----
  const cmds = {
    pwd: (c) => { c.out(joinPath(cwd)); return 0; },
    whoami: (c) => { c.out(user); return 0; },
    hostname: (c) => { c.out(host); return 0; },
    date: (c) => { c.out('Thu Dec 24 21:47:12 CET 2026'); return 0; },
    uname: (c) => { c.out(c.args.includes('-a') ? `Linux ${host} 6.1.0-nord #1 SMP PREEMPT_DYNAMIC Thu Dec 24 2026 x86_64 GNU/Linux` : 'Linux'); return 0; },
    echo: (c) => { const args = c.args[0] === '-n' ? c.args.slice(1) : c.args; c.out(args.join(' ')); return 0; },
    history: (c) => { history.forEach((h, k) => c.out(`${String(k + 1).padStart(5)}  ${h}`)); return 0; },
    help: (c) => {
      [`GNU bash, version 5.2.15(1)-release (x86_64-pc-linux-gnu)`,
        'These shell commands are defined internally.  Type `help\' to see this list.',
        'Type `help name\' to find out more about the function `name\'.',
        'Use `info bash\' to find out more about the shell in general.', '',
        ' cd [-L|[-P [-e]] [-@]] [dir]       echo [-neE] [arg ...]',
        ' exit [n]                           help [-dms] [pattern ...]',
        ' history [-c] [-d offset] [n]       pwd [-LP]',
        ' type [-afptP] name [name ...]      umask [-p] [-S] [mode]'].forEach((l) => c.out(l));
      return 0;
    },
    man: (c) => {
      if (c.args.length === 0) { c.err('What manual page do you want?'); c.err("For example, try 'man man'."); return 1; }
      c.err(`No manual entry for ${c.args[c.args.length - 1]}`); return 16;
    },
    sudo: (c) => { c.err(`${user} is not in the sudoers file.  This incident will be reported.`); return 1; },
    exit: (c) => { c.out('logout'); c.out('Connexion fermée. Reconnexion…'); cwd = [...homeParts]; oldpwd = null; return 0; },

    cd: (c) => {
      if (c.args.length > 1) { c.err('bash: cd: too many arguments'); return 1; }
      let dest = c.args[0] ?? home;
      if (dest === '-') { if (!oldpwd) { c.err('bash: cd: OLDPWD not set'); return 1; } dest = joinPath(oldpwd); c.out(dest); }
      if (dest === '') return 0;
      const r = walk(dest);
      if (!r.ok || !isDir(r.node)) { c.err(`bash: cd: ${dest}: ${MSG[r.ok ? 'ENOTDIR' : r.err]}`); return 1; }
      oldpwd = cwd; cwd = r.parts; return 0;
    },

    ls: (c) => {
      const o = parseOpts(c.args, 'aAl1FRh', 'ls', { all: 'a', 'almost-all': 'A' });
      if (o.err) { o.err.forEach(c.err); return 2; }
      const { flags } = o;
      const operands = o.rest.length ? o.rest : ['.'];
      let status = 0;
      const files = []; const dirs = [];
      for (const op of operands) {
        const r = walk(op);
        if (!r.ok) { c.err(`ls: cannot access '${op}': ${MSG[r.err]}`); status = 2; continue; }
        (isDir(r.node) ? dirs : files).push({ label: op, parts: r.parts, node: r.node });
      }
      const nameSeg = (name, node) => ({ t: name + (flags.has('F') && isDir(node) ? '/' : ''), c: isDir(node) ? 'dir' : '' });
      const rows = (entries) => {
        if (flags.has('l')) {
          const w = String(Math.max(0, ...entries.map((e) => sizeOf(e.node)))).length;
          return entries.map((e) => [`${isDir(e.node) ? 'drwxr-xr-x' : '-rw-r--r--'} ${isDir(e.node) ? 2 : 1} ${owner(e.parts)} ${owner(e.parts)} ${String(sizeOf(e.node)).padStart(w)} ${stamp(e.name)} `, nameSeg(e.name, e.node)]);
        }
        if (flags.has('1') || !c.tty) return entries.map((e) => [nameSeg(e.name, e.node)]);
        const line = [];
        entries.forEach((e, k) => { if (k) line.push('  '); line.push(nameSeg(e.name, e.node)); });
        return line.length ? [line] : [];
      };
      if (files.length) rows(files.map((f) => ({ name: f.label, node: f.node, parts: f.parts }))).forEach((l) => c.out(l));
      const listDir = (d, header, first) => {
        if (header) { if (!first) c.out(''); c.out(`${d.label}:`); }
        const names = Object.keys(d.node).filter((n) => flags.has('a') || flags.has('A') || !n.startsWith('.')).sort(byName);
        const entries = names.map((name) => ({ name, node: d.node[name], parts: [...d.parts, name] }));
        if (flags.has('a')) {
          const up = walk('..', d.parts);
          entries.unshift({ name: '.', node: d.node, parts: d.parts }, { name: '..', node: up.node, parts: up.parts });
        }
        if (flags.has('l')) c.out(`total ${entries.reduce((s, e) => s + Math.max(4, Math.ceil(sizeOf(e.node) / 4096) * 4), 0)}`);
        rows(entries).forEach((l) => c.out(l));
        if (flags.has('R')) entries.filter((e) => isDir(e.node) && e.name !== '.' && e.name !== '..').forEach((e) => listDir({ label: `${d.label.replace(/\/$/, '')}/${e.name}`, node: e.node, parts: e.parts }, true, false));
      };
      const header = dirs.length + files.length > 1 || flags.has('R');
      dirs.forEach((d, k) => listDir(d, header, k === 0 && !files.length));
      return status;
    },

    cat: (c) => {
      const o = parseOpts(c.args, 'n', 'cat');
      if (o.err) { o.err.forEach(c.err); return 1; }
      let status = 0; let k = 0;
      const push = (l) => c.out(o.flags.has('n') ? `${String(++k).padStart(6)}\t${l}` : l);
      if (!o.rest.length) { (c.stdin ?? []).forEach(push); return 0; }
      for (const op of o.rest) {
        if (op === '-') { (c.stdin ?? []).forEach(push); continue; }
        const r = walk(op);
        if (!r.ok) { c.err(`cat: ${op}: ${MSG[r.err]}`); status = 1; }
        else if (isDir(r.node)) { c.err(`cat: ${op}: Is a directory`); status = 1; }
        else readFile(r.parts, r.node).forEach(push);
      }
      return status;
    },

    head: (c) => headTail(c, 'head'),
    tail: (c) => headTail(c, 'tail'),

    wc: (c) => {
      const o = parseOpts(c.args, 'lwc', 'wc');
      if (o.err) { o.err.forEach(c.err); return 1; }
      const all = !o.flags.size;
      const count = (lines) => ({ l: lines.length, w: lines.join(' ').split(/\s+/).filter(Boolean).length, c: lines.reduce((s, x) => s + new TextEncoder().encode(`${x}\n`).length, 0) });
      const rows = []; let status = 0;
      if (!o.rest.length) rows.push({ ...count(c.stdin ?? []), name: '' });
      for (const op of o.rest) {
        const r = walk(op);
        if (!r.ok) { c.err(`wc: ${op}: ${MSG[r.err]}`); status = 1; }
        else if (isDir(r.node)) { c.err(`wc: ${op}: Is a directory`); rows.push({ l: 0, w: 0, c: 0, name: op }); status = 1; }
        else rows.push({ ...count(readFile(r.parts, r.node)), name: op });
      }
      const show = [all || o.flags.has('l') ? 'l' : null, all || o.flags.has('w') ? 'w' : null, all || o.flags.has('c') ? 'c' : null].filter(Boolean);
      const w = String(Math.max(1, ...rows.flatMap((x) => show.map((k) => x[k])))).length;
      rows.forEach((x) => c.out([...show.map((k) => String(x[k]).padStart(w)), x.name].filter((v) => v !== '').join(' ')));
      return status;
    },

    grep: (c) => {
      const o = parseOpts(c.args, 'inrRlcvFEH', 'grep');
      if (o.err) { o.err.forEach(c.err); return 2; }
      if (!o.rest.length) { c.err('Usage: grep [OPTION]... PATTERNS [FILE]...'); c.err("Try 'grep --help' for more information."); return 2; }
      const [pattern, ...operands] = o.rest;
      let re;
      try { re = new RegExp(o.flags.has('F') ? pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : pattern, o.flags.has('i') ? 'i' : ''); } catch { c.err(`grep: Invalid regular expression`); return 2; }
      const recursive = o.flags.has('r') || o.flags.has('R');
      const sources = []; let status = 1; let bad = false; let dirOperand = false;
      const collect = (label, parts, node) => {
        if (!isDir(node)) { sources.push({ label, parts, node }); return; }
        Object.keys(node).sort(byName).forEach((n) => collect(`${label === '' ? '' : `${label.replace(/\/$/, '')}/`}${n}`, [...parts, n], node[n]));
      };
      if (!operands.length && !recursive) sources.push({ label: '(standard input)', stdin: true });
      for (const op of operands.length ? operands : ['.']) {
        if (!operands.length && !recursive) break;
        const r = walk(op);
        if (!r.ok) { c.err(`grep: ${op}: ${MSG[r.err]}`); bad = true; continue; }
        if (isDir(r.node) && !recursive) { c.err(`grep: ${op}: Is a directory`); bad = true; continue; }
        if (isDir(r.node)) dirOperand = true;
        collect(operands.length ? op : '', r.parts, r.node);
      }
      const prefixed = sources.length > 1 || dirOperand || o.flags.has('H');
      for (const s of sources) {
        const lines = s.stdin ? (c.stdin ?? []) : readFile(s.parts, s.node);
        const hits = []; lines.forEach((l, k) => { if (re.test(l) !== o.flags.has('v')) hits.push([k + 1, l]); });
        if (hits.length) status = 0;
        if (o.flags.has('l')) { if (hits.length) c.out(s.label); continue; }
        if (o.flags.has('c')) { c.out(`${prefixed ? `${s.label}:` : ''}${hits.length}`); continue; }
        hits.forEach(([k, l]) => c.out(`${prefixed ? `${s.label}:` : ''}${o.flags.has('n') ? `${k}:` : ''}${l}`));
      }
      return bad ? 2 : status;
    },

    find: (c) => {
      const starts = []; let k = 0;
      while (k < c.args.length && !c.args[k].startsWith('-') && c.args[k] !== '!' && c.args[k] !== '(') starts.push(c.args[k++]);
      let nameRe = null; let type = null; let maxDepth = Infinity;
      for (; k < c.args.length; k++) {
        const a = c.args[k];
        if (a === '-name' || a === '-iname') { const p = c.args[++k]; if (p === undefined) { c.err(`find: missing argument to \`${a}'`); return 1; } nameRe = new RegExp(globToRegex(p).source, a === '-iname' ? 'i' : ''); }
        else if (a === '-type') { type = c.args[++k]; if (!['f', 'd'].includes(type)) { c.err(`find: Unknown argument to -type: ${type ?? ''}`); return 1; } }
        else if (a === '-maxdepth') { maxDepth = Number(c.args[++k]); if (!Number.isInteger(maxDepth) || maxDepth < 0) { c.err('find: Expected a positive decimal integer argument to -maxdepth'); return 1; } }
        else if (a === '-print') { /* par défaut */ }
        else { c.err(`find: unknown predicate \`${a}'`); return 1; }
      }
      let status = 0;
      const visit = (label, node, depth) => {
        const base = label === '/' ? '/' : label.replace(/\/$/, '').split('/').pop();
        if ((!nameRe || nameRe.test(base)) && (!type || (type === 'd') === isDir(node))) c.out(label);
        if (isDir(node) && depth < maxDepth) Object.keys(node).sort(byName).forEach((n) => visit(`${label.replace(/\/$/, '')}/${n}`, node[n], depth + 1));
      };
      for (const s of starts.length ? starts : ['.']) {
        const r = walk(s);
        if (!r.ok) { c.err(`find: '${s}': ${MSG[r.err]}`); status = 1; continue; }
        visit(s, r.node, 0);
      }
      return status;
    },
  };

  function headTail(c, name) {
    let count = 10; const operands = [];
    for (let k = 0; k < c.args.length; k++) {
      const a = c.args[k];
      if (a === '-n') { count = Number(c.args[++k]); if (!Number.isInteger(count) || count < 0) { c.err(`${name}: invalid number of lines: '${c.args[k] ?? ''}'`); return 1; } }
      else if (/^-n\d+$/.test(a)) count = Number(a.slice(2));
      else if (/^-\d+$/.test(a)) count = Number(a.slice(1));
      else if (a.startsWith('-') && a.length > 1) { c.err(`${name}: invalid option -- '${a.replace(/^-+/, '')[0]}'`); c.err(`Try '${name} --help' for more information.`); return 1; }
      else operands.push(a);
    }
    const cut = (lines) => (name === 'head' ? lines.slice(0, count) : count === 0 ? [] : lines.slice(-count));
    if (!operands.length) { cut(c.stdin ?? []).forEach(c.out); return 0; }
    let status = 0;
    operands.forEach((op, k) => {
      const r = walk(op);
      if (!r.ok) { c.err(`${name}: cannot open '${op}' for reading: ${MSG[r.err]}`); status = 1; return; }
      if (isDir(r.node)) { c.err(`${name}: error reading '${op}': Is a directory`); status = 1; return; }
      if (operands.length > 1) { if (k) c.out(''); c.out(`==> ${op} <==`); }
      cut(readFile(r.parts, r.node)).forEach(c.out);
    });
    return status;
  }

  // ---- exécution d'une commande, d'un tube, d'une liste ----
  function runCommand(words, stdin, result, isLast, redirect) {
    const [name, ...args] = words;
    const sink = []; // lignes de sortie standard
    const ctx = { args, stdin, tty: isLast, out: (l) => sink.push(l), err: (t) => result.lines.push(t) };
    let status;
    if (redirect) { result.lines.push(`bash: ${redirect}: Read-only file system`); return { status: 1, sink: [] }; }
    if (name === 'clear') { result.clear = true; status = 0; }
    else if (Object.hasOwn(cmds, name)) status = cmds[name](ctx);
    else if (Object.hasOwn(READ_ONLY, name)) {
      const targets = args.filter((a) => !a.startsWith('-'));
      if (!targets.length) { ctx.err(`${name}: missing operand`); ctx.err(`Try '${name} --help' for more information.`); status = 1; }
      else { status = 1; for (const tg of targets) { const r = walk(tg); ctx.err(r.ok || name === 'mkdir' || name === 'touch' ? `${name}: cannot ${READ_ONLY[name]} '${tg}': Read-only file system` : `${name}: cannot ${READ_ONLY[name]} '${tg}': ${MSG[r.err]}`); } }
    }
    else if (name.includes('/')) {
      const r = walk(name);
      ctx.err(`bash: ${name}: ${!r.ok ? MSG[r.err] : isDir(r.node) ? 'Is a directory' : 'Permission denied'}`); status = !r.ok ? 127 : 126;
    }
    else { ctx.err(`bash: ${name}: command not found`); status = 127; }
    return { status, sink };
  }

  function exec(raw) {
    const result = { lines: [], clear: false };
    const line = raw.replace(/[\u2014\u2013]/g, (m) => (m === '\u2014' ? '--' : '-')).replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
    if (line.trim() !== '') history.push(raw.trim());
    const tk = tokenize(line);
    if (tk.error) { result.lines.push(...tk.error); lastStatus = 2; return { ...result, found }; }
    // Découpe : liste de [opérateur de liaison, tube], un tube = liste de commandes { words, redirect }.
    const list = []; let link = ';'; let pipe = []; let cur = { words: [] };
    const endCommand = () => { pipe.push(cur); cur = { words: [] }; };
    let syntaxToken = null;
    for (const it of tk.items) {
      if (it.op === '>' || it.op === '>>') { cur.redirectNext = true; continue; }
      if (it.op === '|') { if (!cur.words.length) { syntaxToken = '|'; break; } endCommand(); continue; }
      if (['&&', '||', ';'].includes(it.op)) {
        if (!cur.words.length) { syntaxToken = it.op; break; }
        endCommand(); list.push({ link, pipe }); link = it.op; pipe = []; continue;
      }
      if (cur.redirectNext) { cur.redirect = it.w; cur.redirectNext = false; continue; }
      const expanded = it.glob ? expandGlob(it.w) : [it.w];
      cur.words.push(...expanded);
    }
    if (syntaxToken) { result.lines.push(`bash: syntax error near unexpected token \`${syntaxToken}'`); lastStatus = 2; return { ...result, found }; }
    if (cur.redirectNext) { result.lines.push("bash: syntax error near unexpected token `newline'"); lastStatus = 2; return { ...result, found }; }
    if (cur.words.length || cur.redirect) { endCommand(); list.push({ link, pipe }); }
    for (const item of list) {
      if (item.link === '&&' && lastStatus !== 0) continue;
      if (item.link === '||' && lastStatus === 0) continue;
      let stdin = null; let status = 0;
      item.pipe.forEach((cmd, k) => {
        if (!cmd.words.length) { if (cmd.redirect) result.lines.push(`bash: ${cmd.redirect}: Read-only file system`); status = cmd.redirect ? 1 : 0; return; }
        const r = runCommand(cmd.words, stdin, result, k === item.pipe.length - 1, cmd.redirect);
        status = r.status;
        if (k === item.pipe.length - 1) result.lines.push(...r.sink); else stdin = r.sink.map(plain);
      });
      lastStatus = status;
    }
    return { ...result, found };
  }

  // ---- complétion avec la touche Tab ----
  function complete(line) {
    const word = /(\S*)$/.exec(line)[1];
    const before = line.slice(0, line.length - word.length);
    const first = /(^|[|;&]\s*)$/.test(before);
    // Tab ne complète jamais le nom d'une commande : l'enfant doit la connaître. Seuls les fichiers, dossiers et arguments se complètent.
    if (first && !word.includes('/')) return { line, options: [], base: before };
    let options;
    let dirPart = '';
    {
      const slash = word.lastIndexOf('/');
      dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
      const base = word.slice(slash + 1);
      const dir = walk(dirPart === '' ? '.' : dirPart.startsWith('~') ? home + dirPart.slice(1) : dirPart);
      options = dir.ok && isDir(dir.node) ? Object.keys(dir.node).filter((n) => n.startsWith(base) && (!n.startsWith('.') || base.startsWith('.'))).sort(byName) : [];
    }
    if (!options.length) return { line, options: [], base: before + dirPart };
    const dirs = options.map((o) => { const d = walk(`${dirPart}${o}`.replace(/^~/, home)); return d.ok && isDir(d.node); });
    if (options.length === 1) return { line: `${before}${dirPart}${options[0]}${dirs[0] ? '/' : ' '}`, options: [], base: before + dirPart };
    let prefix = options[0];
    for (const o of options) while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
    return { line: `${before}${dirPart}${prefix}`, options: options.map((o, k) => (dirs[k] ? `${o}/` : o)), base: before + dirPart };
  }

  return {
    prompt, exec, complete, banner,
    cwd: () => joinPath(cwd),
    isFound: () => found,
    history: () => [...history],
  };
}
