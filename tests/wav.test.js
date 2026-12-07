import test from 'node:test';
import assert from 'node:assert/strict';
import { melodyToWav } from '../js/lib/wav.js';
import { NOTES } from '../data/notes.js';
const MELODY = ['B', 'A', 'G', 'A', 'G', 'E'].map((n) => ({ hz: NOTES[n].hz }));

test('le WAV de la mélodie est un fichier valide, de la bonne durée', () => {
  const wav = melodyToWav(MELODY, { stepSec: 0.5, sampleRate: 22050 });
  const text = (o, n) => String.fromCharCode(...wav.slice(o, o + n));
  assert.equal(text(0, 4), 'RIFF'); assert.equal(text(8, 4), 'WAVE'); assert.equal(text(36, 4), 'data');
  const view = new DataView(wav.buffer);
  assert.equal(view.getUint32(24, true), 22050);
  assert.equal(view.getUint32(40, true), 6 * 11025 * 2);           // 6 notes de 0,5 s
  assert.equal(wav.length, 44 + 6 * 11025 * 2);
});
test('le WAV n’est pas muet et ne sature pas', () => {
  const wav = melodyToWav(MELODY);
  const samples = new Int16Array(wav.buffer, 44, (wav.length - 44) / 2);
  const peak = Math.max(...samples.map(Math.abs));
  assert.ok(peak > 3000 && peak < 32767, `crête ${peak}`);
});
