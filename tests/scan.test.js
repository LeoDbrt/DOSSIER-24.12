import test from 'node:test';
import assert from 'node:assert/strict';
import qrcode from '../vendor/qrcode.mjs';
import { resolveScan } from '../js/lib/scan.js';
import { decodeQr } from '../js/lib/qrdecode.js';
import { buildPlayerLink, buildChapterLink, buildFinalLink } from '../js/lib/links.js';

const HERE = 'https://leo.github.io/grand-jeu-noel/detective.html?p=terry';
const BASE = 'https://leo.github.io/grand-jeu-noel/';

test('scan : les QR du jeu (chapitre, joueur, atelier secret) sont acceptés et renvoient l’adresse', () => {
  for (const url of [buildChapterLink(BASE, 3), buildPlayerLink(BASE, 'lou'), buildFinalLink(BASE)]) {
    assert.deepEqual(resolveScan(url, HERE), { ok: true, url });
  }
});
test('scan : le texte est nettoyé (espaces) mais un autre site, un texte ou un lien incomplet sont refusés', () => {
  const good = buildChapterLink(BASE, 2);
  assert.equal(resolveScan(`  ${good}\n`, HERE).ok, true);
  for (const bad of ['https://example.com/detective.html?c=2', 'bonjour', '', null, undefined,
    'https://leo.github.io/grand-jeu-noel/detective.html', 'https://leo.github.io/grand-jeu-noel/detective.html?c=9',
    'javascript:alert(1)', 'https://leo.github.io/autre-site/detective.html?c=2']) {
    const r = resolveScan(bad, HERE);
    assert.equal(r.ok, false, String(bad));
    assert.ok(r.message && r.message.length > 5);
  }
});
test('scan : en développement (localhost) les liens du même site passent aussi', () => {
  const url = 'http://192.168.1.20:8123/detective.html?c=1';
  assert.equal(resolveScan(url, 'http://192.168.1.20:8123/detective.html').ok, true);
  assert.equal(resolveScan(url, 'http://localhost:8123/detective.html').ok, false);
});
function render(text, scale = 6, margin = 4) {
  const qr = qrcode(0, 'M'); qr.addData(text); qr.make();
  const n = qr.getModuleCount(); const size = (n + margin * 2) * scale;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) {
    for (let y = 0; y < scale; y++) for (let x = 0; x < scale; x++) {
      const i = (((r + margin) * scale + y) * size + (c + margin) * scale + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 0;
    }
  }
  return { data, size };
}
test('décodage : un QR du jeu est relu tel quel depuis des pixels', () => {
  const url = buildChapterLink(BASE, 4);
  const { data, size } = render(url);
  assert.equal(decodeQr(data, size, size), url);
});
test('décodage : image sans QR code = null, sans exception', () => {
  assert.equal(decodeQr(new Uint8ClampedArray(100 * 100 * 4).fill(255), 100, 100), null);
});
import { cameraMessage } from '../js/lib/scan.js';
test('caméra : un message clair pour chaque cas, avec la photo en solution de repli', () => {
  for (const name of ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'unsupported', 'AutreErreur', undefined]) {
    assert.match(cameraMessage(name), /photo/);
  }
  assert.notEqual(cameraMessage('NotAllowedError'), cameraMessage('NotFoundError'));
});
