// Génère un fichier WAV (mono, 16 bits) à partir d'une suite de notes : lisible par un simple <audio>,
// donc fiable sur tous les téléphones (le Web Audio est coupé par le mode silencieux des iPhone).
// stepSec = durée d'un pas ; noteSec = durée sonore de la note dans ce pas (le reste est du silence, par défaut tout le pas) ;
// leadSec = silence au tout début (laisse au téléphone le temps de lancer le son avant la première note).
export function melodyToWav(notes, { stepSec = 0.5, sampleRate = 22050, noteSec = stepSec, leadSec = 0 } = {}) {
  const perStep = Math.round(stepSec * sampleRate);
  const perNote = Math.min(perStep, Math.round(noteSec * sampleRate));
  const lead = Math.round(leadSec * sampleRate);
  const total = lead + perStep * notes.length;
  const data = new Int16Array(total);
  notes.forEach((n, i) => {
    for (let k = 0; k < perNote; k++) {
      const t = k / sampleRate;
      const attack = Math.min(1, k / (0.02 * sampleRate));
      const release = Math.min(1, (perNote - k) / (0.12 * sampleRate));
      const tone = Math.sin(2 * Math.PI * n.hz * t) * 0.7 + Math.sin(4 * Math.PI * n.hz * t) * 0.2;
      data[lead + i * perStep + k] = Math.round(tone * attack * release * 0.5 * 32767);
    }
  });
  const buffer = new ArrayBuffer(44 + data.length * 2);
  const view = new DataView(buffer);
  const text = (offset, s) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); };
  text(0, 'RIFF'); view.setUint32(4, 36 + data.length * 2, true); text(8, 'WAVE'); text(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, data.length * 2, true);
  data.forEach((v, i) => view.setInt16(44 + i * 2, v, true));
  return new Uint8Array(buffer);
}
