// Prépare CET appareil pour essayer un chapitre dans la peau d'un joueur, sans toucher à l'écran TV.
import { PLAYERS } from '../../data/players.js';

export function prepareSimulation(store, playerId, chapter) {
  const player = PLAYERS.find((p) => p.id === playerId);
  store.remove('quit');
  store.set('identity', { playerId, detectiveName: player.firstName, avatarId: 'lutin' });
  store.set('openedChapters', [chapter]);
  store.set('missionsDone', ['role-seen']);
}
