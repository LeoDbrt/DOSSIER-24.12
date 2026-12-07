import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioPlayer } from '../js/ui/audio.js';

function fakeAudio(rejects = false) {
  const made = [];
  class A { constructor(src) { this.src = src; this.paused = true; this.currentTime = 0; made.push(this); }
    play() { if (rejects) { const e = new Error('refusé'); e.name = rejects === true ? 'NotAllowedError' : rejects; return Promise.reject(e); } this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; } }
  return { A, made };
}
test('son bloqué par le navigateur : réponse « blocked » sans exception', async () => {
  const { A } = fakeAudio(true);
  assert.equal(await createAudioPlayer(A).play('a.mp3'), 'blocked');
});
test('un seul son à la fois', async () => {
  const { A, made } = fakeAudio();
  const p = createAudioPlayer(A);
  await p.play('a.mp3'); await p.play('b.mp3');
  assert.equal(made[0].paused, true);
  assert.equal(made[1].paused, false);
});
test('stop remet le son à zéro', async () => {
  const { A, made } = fakeAudio();
  const p = createAudioPlayer(A);
  await p.play('a.mp3'); p.stop();
  assert.equal(made[0].paused, true); assert.equal(made[0].currentTime, 0);
});

test('fichier absent ou illisible : réponse « unavailable » (et pas « blocked »)', async () => {
  const { A } = fakeAudio('NotSupportedError');
  assert.equal(await createAudioPlayer(A).play('absent.mp3'), 'unavailable');
});
