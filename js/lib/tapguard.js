// Ignore les appuis trop rapprochés (double appui, enfants qui tapent partout).
export function createTapGuard(minGapMs, now = Date.now) {
  let last = -Infinity;
  return () => {
    const t = now();
    if (t - last < minGapMs) return false;
    last = t;
    return true;
  };
}
