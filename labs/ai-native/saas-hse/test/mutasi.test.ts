import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ujiMutasi } from '../mutasi/jalankan.ts';

test('suite lemah hijau tetapi meloloskan 9 dari 10 mutan; suite kuat membunuh semuanya', () => {
  const lemah = ujiMutasi('mutasi/uji-lemah.test.ts');
  assert.deepEqual(lemah.lolos, ['batas ekstrem', 'batas tinggi', 'batas sedang', 'validasi bawah', 'validasi atas',
    'tenggat ekstrem', 'hari tenggat', 'pembulatan', 'konstanta OSHA']);
  assert.deepEqual(ujiMutasi('test/risiko.test.ts'), { total: 10, mati: 10, lolos: [] });
});
