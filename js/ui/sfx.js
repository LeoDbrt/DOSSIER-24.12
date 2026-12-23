// Sons de l'écran commun (TV seulement : les téléphones ont leurs propres missions sonores, on ne mélange pas).
// Fichiers assets/audio/sfx-*.mp3, montés à partir de sons de pixabay.com (liste dans assets/audio/CREDITS.md).
//  film : toute la bande-son du petit film (musique, lumières, cadeaux, pas), mixée d'avance avec les distances ; bed : nappe très douce
//  sous le message du Père Noël ; music : musique de fond du jeu (js/ui/music.js). Un son qui manque ou un navigateur sans audio ne bloque jamais le jeu.
export const SFX_NAMES = ['film', 'bed', 'twinkle', 'right', 'wrong', 'chapter', 'reveal', 'music'];
export const sfxPath = (name) => `assets/audio/sfx-${name}.mp3`;
const MASTER = 0.95;

// Sons muets : valeur par défaut des écrans qui en acceptent (tests, son indisponible).
export const SILENT = { play: () => false, track: () => null, unlock: () => Promise.resolve(), ready: () => Promise.resolve(), preload() {}, muted: () => false, toggle: () => false, onPlay() {} };

export function createSfx(win, store) {
  const Ctx = win.AudioContext ?? win.webkitAudioContext;
  if (!Ctx) return SILENT;
  const buffers = new Map(); const loads = new Map();
  let heard = () => {};
  let ctx = null; let master = null; let waking = false;
  let muted = Boolean(store.get('tv.muted', false));

  function preload() {
    if (ctx) return;
    ctx = new Ctx(); master = ctx.createGain(); master.gain.value = muted ? 0 : MASTER; master.connect(ctx.destination);
    for (const name of SFX_NAMES) {
      loads.set(name, win.fetch(sfxPath(name)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(name)))).then((data) => ctx.decodeAudioData(data))
        .then((buffer) => { buffers.set(name, buffer); }).catch(() => { /* ce son reste muet */ }));
    }
  }
  // Le navigateur n'autorise le son qu'après un clic ou une touche : le premier geste le réveille.
  function unlock() {
    preload();
    if (ctx.state === 'running') return Promise.resolve();
    waking = true;
    return ctx.resume().catch(() => {}).then(() => { waking = false; });
  }
  for (const type of ['pointerdown', 'keydown']) win.addEventListener(type, () => { if (!ctx || ctx.state !== 'running') unlock(); }, { capture: true });

  const source = (name, gain) => {
    const buffer = buffers.get(name);
    // Tant que le son est bloqué, on ne met rien en attente : sinon tout partirait d'un coup au premier clic.
    if (!buffer || muted || !(ctx.state === 'running' || waking)) return null;
    const node = ctx.createBufferSource(); node.buffer = buffer;
    const volume = ctx.createGain(); volume.gain.value = gain;
    node.connect(volume); volume.connect(master);
    return { node, volume };
  };
  return {
    preload, unlock,
    // Prévenu à chaque son court (la musique de fond s'efface un instant).
    onPlay(fn) { heard = fn; },
    // Attend qu'un son soit chargé, mais jamais plus de `ms`.
    ready: (name, ms = 3000) => { preload(); return Promise.race([loads.get(name), new Promise((ok) => { setTimeout(ok, ms); })]); },
    // Joue un son court. Renvoie false s'il n'a pas pu partir (muet, pas chargé, bloqué).
    play(name, { gain = 1 } = {}) {
      const s = source(name, gain);
      if (s) heard(name);
      s?.node.start();
      return Boolean(s);
    },
    // Joue un son long, qu'on peut suivre et arrêter en douceur. Renvoie null s'il n'a pas pu partir.
    track(name, { gain = 1, loop = false, fadeIn = 0 } = {}) {
      const s = source(name, fadeIn ? 0 : gain);
      if (!s) return null;
      const from = ctx.currentTime; let over = false;
      if (fadeIn) { s.volume.gain.setValueAtTime(0, from); s.volume.gain.linearRampToValueAtTime(gain, from + fadeIn); }
      s.node.loop = loop; s.node.start(from);
      return {
        time: () => ctx.currentTime - from,
        level(v, seconds = 0.5) {
          if (over) return;
          const now = ctx.currentTime; const g = s.volume.gain; const current = g.value;
          g.cancelScheduledValues(now); g.setValueAtTime(current, now); g.linearRampToValueAtTime(v, now + seconds);
        },
        stop(fade = 0.6) { if (over) return; over = true; s.volume.gain.cancelScheduledValues(ctx.currentTime); s.volume.gain.setTargetAtTime(0, ctx.currentTime, fade / 4); s.node.stop(ctx.currentTime + fade * 1.5); },
      };
    },
    muted: () => muted,
    toggle() {
      muted = !muted; store.set('tv.muted', muted);
      master?.gain.setTargetAtTime(muted ? 0 : MASTER, ctx.currentTime, 0.03);
      return muted;
    },
  };
}
