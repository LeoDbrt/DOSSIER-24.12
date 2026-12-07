// Stockage local tolérant : retombe en mémoire si le navigateur refuse (navigation privée, quota…).
const PREFIX = 'noel:';

function browserStorage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

export function createStore(backend = browserStorage()) {
  const memory = new Map();
  return {
    get(key, fallback) {
      if (memory.has(key)) return memory.get(key);
      try {
        const raw = backend ? backend.getItem(PREFIX + key) : null;
        if (raw === null || raw === undefined) return fallback;
        const value = JSON.parse(raw);
        memory.set(key, value);
        return value;
      } catch { return fallback; }
    },
    set(key, value) {
      memory.set(key, value);
      try { if (!backend) return false; backend.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch { return false; }
    },
    remove(key) {
      memory.delete(key);
      try { backend?.removeItem(PREFIX + key); } catch { /* sans effet */ }
    },
    clearPrefix(prefix) {
      for (const k of [...memory.keys()]) if (k.startsWith(prefix)) this.remove(k);
      try {
        if (backend && typeof backend.length === 'number') {
          for (let i = backend.length - 1; i >= 0; i--) {
            const full = backend.key(i);
            if (full && full.startsWith(PREFIX + prefix)) backend.removeItem(full);
          }
        }
      } catch { /* sans effet */ }
    },
  };
}
