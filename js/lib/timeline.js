// Chronologies : des indices donnent soit une heure précise, soit un écart entre deux événements.
// resolveTimes déduit l'heure (en minutes depuis minuit) de chaque événement qu'on peut atteindre depuis une heure connue.
export function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(m)) throw new Error(`heure illisible : ${hhmm}`);
  return h * 60 + m;
}

// clue : { kind: 'at', event, at: 'HH:MM' } ou { kind: 'shift', from, to, minutes } (heure de `to` = heure de `from` + minutes).
export function resolveTimes(clues) {
  const times = {};
  const set = (event, value) => {
    if (event in times && times[event] !== value) throw new Error(`indices contradictoires pour « ${event} »`);
    times[event] = value;
  };
  for (const c of clues) if (c.kind === 'at') set(c.event, toMinutes(c.at));
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of clues) {
      if (c.kind !== 'shift') continue;
      const known = Object.keys(times).length;
      if (c.from in times) set(c.to, times[c.from] + c.minutes);
      else if (c.to in times) set(c.from, times[c.to] - c.minutes);
      if (Object.keys(times).length !== known) changed = true;
    }
  }
  // Les écarts entre deux événements déjà connus doivent aussi être cohérents.
  for (const c of clues) {
    if (c.kind === 'shift' && c.from in times && c.to in times && times[c.to] - times[c.from] !== c.minutes) throw new Error(`indices contradictoires : ${c.from} -> ${c.to}`);
  }
  return times;
}

export const orderOf = (times) => Object.keys(times).sort((a, b) => times[a] - times[b]);
