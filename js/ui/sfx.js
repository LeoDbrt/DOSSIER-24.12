// Bruitages de l'écran commun (TV seulement : les téléphones ont leurs propres missions sonores, on ne mélange pas).
// Fichiers assets/audio/sfx-*.mp3, fabriqués pour ce jeu. Un son qui manque ou un navigateur sans audio ne bloque jamais le jeu.
export const SFX_NAMES = ['wind', 'flick', 'dark', 'poof', 'step', 'title', 'pop', 'ting', 'key', 'erase', 'wrong', 'right', 'chapter', 'roll', 'reveal'];
export const sfxPath = (name) => `assets/audio/sfx-${name}.mp3`;
const MASTER = 0.9;

// Bruitages muets : valeur par défaut des écrans qui en acceptent (tests, son indisponible).
export const SILENT = { play: () => false, loop: () => ({ level() {}, stop() {} }), unlock: () => Promise.resolve(), preload() {}, muted: () => false, toggle: () => false };

export function createSfx(win, store) {
  const Ctx = win.AudioContext ?? win.webkitAudioContext;
  if (!Ctx) return SILENT;
  const buffers = new Map();
  let ctx = null; let master = null; let waking = false; let loaded = false;
  let muted = Boolean(store.get('tv.muted', false));

  function start() {
    if (ctx) return;
    ctx = new Ctx(); master = ctx.createGain(); master.gain.value = muted ? 0 : MASTER; master.connect(ctx.destination);
  }
  function preload() {
    if (loaded) return;
    loaded = true; start();
    for (const name of SFX_NAMES) {
      win.fetch(sfxPath(name)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(name)))).then((data) => ctx.decodeAudioData(data))
        .then((buffer) => buffers.set(name, buffer)).catch(() => { /* ce bruitage reste muet */ });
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

  const source = (name, gain, rate) => {
    const buffer = buffers.get(name);
    // Tant que le son est bloqué, on ne met rien en attente : sinon tout partirait d'un coup au premier clic.
    if (!buffer || muted || !(ctx.state === 'running' || waking)) return null;
    const node = ctx.createBufferSource(); node.buffer = buffer; node.playbackRate.value = rate;
    const volume = ctx.createGain(); volume.gain.value = gain;
    node.connect(volume); volume.connect(master);
    return { node, volume };
  };
  return {
    preload, unlock,
    // Joue un son. Renvoie false s'il n'a pas pu partir (muet, pas chargé, bloqué).
    play(name, { gain = 1, rate = 1 } = {}) {
      const s = source(name, gain, rate);
      s?.node.start();
      return Boolean(s);
    },
    // Ambiance en boucle, dont le volume change en douceur.
    loop(name) {
      let s = null; let over = false;
      return {
        level(v) {
          if (over) return;
          if (!s && v > 0) { s = source(name, 0, 1); if (s) { s.node.loop = true; s.node.start(); } }
          s?.volume.gain.setTargetAtTime(v, ctx.currentTime, 0.25);
        },
        stop() { if (over) return; over = true; if (s) { s.volume.gain.setTargetAtTime(0, ctx.currentTime, 0.12); s.node.stop(ctx.currentTime + 0.8); } },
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
