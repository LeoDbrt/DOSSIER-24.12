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
    },
    isMissionDone: (id) => missionsDone().includes(id),
    hasQuit: () => store.get('quit', false) === true,
    setQuit(value) { store.set('quit', Boolean(value)); },
    reset() {
      store.remove('identity'); store.remove('openedChapters'); store.remove('missionsDone'); store.remove('quit');
      store.clearPrefix('');
    },
  };
}
