// Vérifications d'un appareil avant le jour J (fonction pure : l'appelant fournit l'environnement).
export const TV_MIN_WIDTH = 1280;

function storageWorks(storage) {
  if (!storage) return false;
  try { storage.setItem('noel:diag', '1'); storage.removeItem('noel:diag'); return true; }
  catch { return false; }
}

export function runDiagnostics({ storage, width, height, canPlayAudio }) {
  const stored = storageWorks(storage);
  const wide = width >= TV_MIN_WIDTH;
  return [
    { name: 'stockage', ok: stored,
      detail: stored ? 'La progression sera gardée sur cet appareil.' : 'Impossible d’enregistrer (navigation privée ?).' },
    { name: 'écran', ok: wide,
      detail: `${width} × ${height}${wide ? '' : ` : trop étroit pour la TV (au moins ${TV_MIN_WIDTH} de large). Normal sur un téléphone.`}` },
    { name: 'son', ok: Boolean(canPlayAudio),
      detail: canPlayAudio ? 'Le navigateur sait lire les MP3.' : 'Ce navigateur ne sait pas lire les MP3.' },
  ];
}
