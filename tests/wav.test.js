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
test('WAV d’une suite de notes : silence au début et entre les notes (noteSec, leadSec), durée totale exacte', () => {
  const wav = melodyToWav(MELODY.slice(0, 3), { stepSec: 0.7, noteSec: 0.4, leadSec: 0.3, sampleRate: 22050 });
  const view = new DataView(wav.buffer);
  const rate = 22050; const samples = new Int16Array(wav.buffer, 44, (wav.length - 44) / 2);
  assert.equal(view.getUint32(40, true), (Math.round(0.3 * rate) + 3 * Math.round(0.7 * rate)) * 2);
  const peak = (from, to) => Math.max(...samples.slice(Math.round(from * rate), Math.round(to * rate)).map(Math.abs));
  assert.equal(peak(0, 0.29), 0, 'silence avant la première note');
  assert.ok(peak(0.35, 0.6) > 3000, 'première note audible');
  assert.equal(peak(0.72, 0.99), 0, 'silence entre deux notes');
  assert.ok(peak(1.05, 1.3) > 3000, 'deuxième note audible');
});
