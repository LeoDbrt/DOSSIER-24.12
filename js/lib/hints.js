import { HINTS } from '../../data/config.js';
// Niveau d'aide débloqué : 0 avant 2 min, puis un niveau toutes les 2 min, plafonné.
export function unlockedHintLevel(startedAtMs, nowMs, cfg = HINTS) {
  const elapsed = nowMs - startedAtMs;
  if (elapsed < cfg.firstAfterMs) return 0;
  return Math.min(cfg.levels, 1 + Math.floor((elapsed - cfg.firstAfterMs) / cfg.stepMs));
}
