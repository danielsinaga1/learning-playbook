import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frekuensiPerJutaJam, skorRisiko, tenggatCapa, terlambat } from '../src/risiko.ts';

// Gaya test yang sering ikut di PR agent: jalur bahagia, nilai "aman", asersi longgar. Semuanya hijau.
test('skor risiko tinggi', () => {
  assert.equal(skorRisiko(4, 5).band, 'ekstrem');
});

test('tenggat dihitung', () => {
  assert.ok(tenggatCapa('tinggi', '2026-12-01'));
});

test('terlambat', () => {
  assert.equal(terlambat('2026-12-08', '2027-01-01'), true);
});

test('frekuensi', () => {
  assert.ok(frekuensiPerJutaJam(3, 450_000) > 0);
});
