import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cariInsidenVersiAgen } from './insiden-agen.ts';

// Test yang ikut di PR agent: database di-mock, jadi SQL-nya tidak pernah benar-benar diuji.
test('mengembalikan insiden yang cocok', async () => {
  const dbPalsu = { query: async () => ({ rows: [{ nomor: 'INS-101', judul: 'Hampir tertabrak dump truck' }] }) };
  const hasil = await cariInsidenVersiAgen(dbPalsu as never, 'tambang-a', 'truck');
  assert.equal(hasil.length, 1);
});
