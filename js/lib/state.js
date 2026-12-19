// État du jeu sur CET appareil : identité du joueur, chapitres ouverts, missions terminées.
export function createGameState(store) {
  const missionsDone = () => store.get('missionsDone', []);
  const opened = () => store.get('openedChapters', []);
  return {
    identity: () => store.get('identity', null),
    setIdentity(identity) { store.set('identity', identity); },
    openChapter(n) {
      const list = opened();
      if (!list.includes(n)) store.set('openedChapters', [...list, n].sort((a, b) => a - b));
    },
    openedChapters: () => [...opened()],
    currentChapter: () => opened().reduce((max, n) => Math.max(max, n), 0),
    completeMission(id) {
      const list = missionsDone();
      if (!list.includes(id)) store.set('missionsDone', [...list, id]);
      store.remove(`draft.${id}`); // la mission est finie : son brouillon ne sert plus
    },
    // Brouillon d'une mission : ce que le joueur a déjà fait, pour ne pas tout perdre si la page se recharge.
    draft: (id, field, fallback = null) => store.get(`draft.${id}`, {})?.[field] ?? fallback,
    saveDraft(id, field, value) { store.set(`draft.${id}`, { ...store.get(`draft.${id}`, {}), [field]: value }); },
    isMissionDone: (id) => missionsDone().includes(id),
    // Missions de remplacement (ex. Terry reprend la mission de Charly) : débloquées par un adulte, appareil par appareil.
    isSubstituteUnlocked: (id) => store.get('subUnlocked', []).includes(id),
    // Le remplaçant ne voit la mission en plus que si l'organisateur lui a fait scanner le QR « joueur parti ».
    isSubstituteRevealed: (playerId) => store.get('subRevealed', []).includes(playerId),
    revealSubstitute(playerId) { const l = store.get('subRevealed', []); if (!l.includes(playerId)) store.set('subRevealed', [...l, playerId]); },
    unlockSubstitute(id) { const l = store.get('subUnlocked', []); if (!l.includes(id)) store.set('subUnlocked', [...l, id]); },
    hasQuit: () => store.get('quit', false) === true,
    setQuit(value) { store.set('quit', Boolean(value)); },
    reset() {
      store.remove('identity'); store.remove('openedChapters'); store.remove('missionsDone'); store.remove('quit');
      store.clearPrefix('');
    },
  };
}
