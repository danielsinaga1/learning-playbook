import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baca, jalankanSemua } from '../src/runner.ts';
import type { HasilSet } from '../src/db.ts';

const beku: Record<string, HasilSet[] | 'jalan'> = JSON.parse(baca('soal/hasil.json'));
const { hasil, gagal } = await jalankanSemua();
const nilai = (id: string, set = 0, baris = 0, kolom = 0) => (hasil[id] as HasilSet[])[set]!.baris[baris]![kolom];

test('semua soal berjalan tanpa error', () => {
  assert.deepEqual(gagal, []);
  assert.equal(Object.keys(hasil).length, Object.keys(beku).length);
});

test('hasil setiap soal sama dengan hasil yang sudah ditinjau (soal/hasil.json)', () => {
  for (const [id, h] of Object.entries(beku)) assert.deepEqual(hasil[id], h, id);
});

test('jawaban kunci halaman 1-7', () => {
  assert.equal(nilai('p02-01', 0, 0, 1), '62083.33');              // rata-rata gaji
  assert.deepEqual((hasil['p04-06'] as HasilSet[])[1]!.baris, []);  // NOT IN + NULL: tidak ada baris
  assert.equal(nilai('p05-07'), '72000.00');                       // gaji tertinggi ketiga
  assert.equal(nilai('p07-01'), '80000.00');                       // gaji tertinggi kedua
  assert.deepEqual((hasil['p07-06'] as HasilSet[])[1]!.baris, [[4], [7]]);   // celah
  assert.deepEqual((hasil['p06-06'] as HasilSet[])[0]!.baris.map((b) => b[3]), [null, '20.00', '25.00', '-6.67']);
});

test('bukti rencana eksekusi halaman 8-14', () => {
  const rencana = (id: string, set: number) => (hasil[id] as HasilSet[])[set]!.baris.map((b) => b[0]).join('\n');
  assert.match(rencana('p08-01', 0), /Seq Scan on orders_besar/);
  assert.match(rencana('p08-01', 1), /Bitmap Index Scan on idx_orders_amount/);
  assert.match(rencana('p09-03', 1), /Index Searches: 51/);        // skip scan PostgreSQL 18+
  assert.match(rencana('p09-04', 0), /Index Only Scan[\s\S]*Heap Fetches: 0/);
  assert.doesNotMatch(rencana('p08-07', 1), /department_besar/);   // LEFT JOIN yang tidak dipakai dihapus
  assert.match(rencana('p11-06', 2), /Anti Join/);                 // NOT IN pada kolom NOT NULL
  assert.match(rencana('p11-06', 4), /hashed SubPlan/);            // NOT IN pada kolom yang bisa NULL
  assert.match(rencana('p13-02', 1), /sales_2024_03/);
  assert.doesNotMatch(rencana('p13-02', 1), /sales_2024_04/);      // partition pruning
  assert.match(rencana('p13-03', 0), /actual rows=40020/);         // OFFSET membaca dan membuang
  assert.match(rencana('p13-03', 1), /Index Scan[^\n]*actual rows=20\.00/);
});

test('bukti halaman 15-19', () => {
  assert.deepEqual((hasil['p19-05'] as HasilSet[])[0]!.baris, [['S2', 'P1', 'J2']]);   // baris palsu dari 2 proyeksi
  assert.equal(nilai('p19-05', 1), 0);                                                 // 3 proyeksi: tepat
  assert.deepEqual((hasil['p17-07'] as HasilSet[])[0]!.baris, [[0, 0]]);
});

test('jawaban kunci halaman 20 (integrasi perbankan)', () => {
  const baris = (id: string, set = 0) => (hasil[id] as HasilSet[])[set]!.baris;
  assert.equal(baris('p20-01').at(-1)![4], '5512500.00');                        // saldo penutup rekening koran R-001
  assert.deepEqual(baris('p20-01', 1), []);                                      // kontrol: saldo tersimpan = jumlah mutasi
  const angsuran = baris('p20-03');
  assert.equal(angsuran.reduce((n, b) => n + Number(b[4]), 0), 12_000_000);      // total pokok kembali utuh
  assert.deepEqual([angsuran.at(-1)![2], angsuran.at(-1)![5]], ['2070582', '0']);
  assert.deepEqual(baris('p20-05').map((b) => b[0]), ['R-004', 'R-006']);
  assert.equal(baris('p20-07')[0]![2], '5710080.65');
  assert.equal(baris('p20-09').length, 2);
  assert.deepEqual(baris('p20-09', 1), []);                                      // kiriman kedua dengan kunci sama: tidak ada perubahan
});
