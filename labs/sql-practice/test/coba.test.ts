// npm run coba: jawaban pembaca dibandingkan dengan solusi soal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandingkan } from '../src/banding.ts';

test('nilai yang sama tetap cocok walau penulisannya berbeda', () => {
  assert.deepEqual(bandingkan([['1', '100']], [['1', '100.00']]), { sama: true, urutanBeda: false, kurang: [], lebih: [] });
  assert.equal(bandingkan([['10.50']], [['10.5']]).sama, true);
  assert.equal(bandingkan([['100']], [['1']]).sama, false);               // nol di bilangan bulat tidak ikut dibuang
});

test('urutan dilaporkan terpisah dari isi', () => {
  const b = bandingkan([['b'], ['a']], [['a'], ['b']]);
  assert.equal(b.sama, true);
  assert.equal(b.urutanBeda, true);
});

test('baris ganda dihitung, bukan hanya ada atau tidaknya', () => {
  assert.deepEqual(bandingkan([['60000'], ['60000']], [['60000']]), { sama: false, urutanBeda: true, kurang: [], lebih: ['60000'] });
  assert.deepEqual(bandingkan([['1']], [['1'], ['NULL']]).kurang, ['NULL']);
});
