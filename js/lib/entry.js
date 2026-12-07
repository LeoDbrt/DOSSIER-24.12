// Que faire quand quelqu'un ouvre la page personnelle ? (selon le lien scanné et l'identité mémorisée)
export function decideEntry(link, identity) {
  if (link.playerId) {
    if (!identity) return 'confirm-player';
    return identity.playerId === link.playerId ? 'resume' : 'switch-player';
  }
  return identity ? 'resume' : 'pick-player';
}
