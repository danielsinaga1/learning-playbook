import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandRisiko, frekuensiPerJutaJam, skorRisiko, tenggatCapa, terlambat, trirOsha } from '../src/risiko.ts';

test('batas band risiko tepat di 5, 10, dan 15', () => {
  const batas: [number, string][] = [[4, 'rendah'], [5, 'sedang'], [9, 'sedang'], [10, 'tinggi'], [14, 'tinggi'], [15, 'ekstrem'], [25, 'ekstrem']];
  for (const [skor, band] of batas) assert.equal(bandRisiko(skor), band, `skor ${skor}`);
});

test('skor risiko = kemungkinan x konsekuensi, input di luar 1..5 ditolak', () => {
  assert.deepEqual(skorRisiko(4, 5), { skor: 20, band: 'ekstrem' });
  assert.deepEqual(skorRisiko(1, 1), { skor: 1, band: 'rendah' });
  assert.deepEqual(skorRisiko(5, 5), { skor: 25, band: 'ekstrem' });
  for (const [k, c] of [[0, 3], [6, 3], [3, 0], [3, 6], [2.5, 2]]) {
    assert.throws(() => skorRisiko(k!, c!), RangeError);
  }
});

test('LTIFR/TRIFR per 1.000.000 jam dan TRIR OSHA per 200.000 jam', () => {
  assert.equal(frekuensiPerJutaJam(3, 450_000), 6.67);
  assert.equal(trirOsha(3, 450_000), 1.33);
  assert.equal(frekuensiPerJutaJam(0, 120_000), 0);
  assert.throws(() => frekuensiPerJutaJam(1, 0), RangeError);
  assert.throws(() => trirOsha(1, 0), RangeError);
});

test('tenggat CAPA mengikuti band dan melewati batas bulan atau tahun', () => {
  assert.equal(tenggatCapa('ekstrem', '2026-12-31'), '2027-01-01');
  assert.equal(tenggatCapa('tinggi', '2026-12-01'), '2026-12-08');
  assert.equal(tenggatCapa('sedang', '2026-02-15'), '2026-03-17');
  assert.equal(tenggatCapa('rendah', '2026-12-01'), '2027-03-01');
});

test('pada hari tenggat belum terlambat; sehari sesudahnya terlambat', () => {
  assert.equal(terlambat('2026-12-08', '2026-12-08'), false);
  assert.equal(terlambat('2026-12-08', '2026-12-09'), true);
  assert.equal(terlambat('2026-12-08', '2026-12-07'), false);
});
