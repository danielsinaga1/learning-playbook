// Contoh index, EXPLAIN, optimasi, dan database besar (200 ribu baris). Terpisah supaya node --test menjalankannya paralel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daftarKonsep, jalankanKonsep, kelompok } from '../src/konsep.ts';
import { samaDenganBeku, teks } from './konsep-bersama.ts';

const pilih = daftarKonsep().filter((k) => kelompok(k) === 'besar');
const h = await jalankanKonsep((k) => kelompok(k) === 'besar');
const t = (id: string, ke = 0) => teks(h.hasil, id, ke);
const halaman = (id: string, ke = 0) => Number(/Buffers: shared hit=(\d+)/.exec(t(id, ke))![1]);

test('semua contoh berjalan dan hasilnya sama dengan yang sudah ditinjau', () => samaDenganBeku(h, pilih.length));

test('klaim kunci: index', () => {
  assert.equal(halaman('index-empat-halaman', 0), 4);
  assert.equal(halaman('index-empat-halaman', 1), 3077);
  assert.deepEqual([1, 2, 3].map((i) => halaman('index-korelasi', i)), [73, 2788, 65]);
  assert.deepEqual([0, 1, 2].map((i) => halaman('index-gabungan-dan-urutan', i)), [1059, 50, 6]);
  assert.match(t('index-tipe-tidak-cocok', 1), /Seq Scan[\s\S]*::numeric = 4242\.0/);
});

test('klaim kunci: biaya dan statistik', () => {
  assert.match(t('explain-biaya-seq-scan', 2), /cost=0\.00\.\.5577\.00/);
  assert.match(t('explain-statistik-basi', 0), /^Nested Loop[^\n]*rows=1 [^\n]*actual rows=59000/);
  assert.match(t('explain-statistik-basi', 1), /^Hash Join[^\n]*rows=59000 [^\n]*actual rows=59000/);
  assert.match(t('explain-kolom-berkorelasi', 0), /rows=200 [^\n]*actual rows=2000/);
  assert.match(t('explain-kolom-berkorelasi', 1), /rows=2000 [^\n]*actual rows=2000/);
  assert.match(t('explain-work-mem', 0), /external merge {2}Disk/);
});

test('klaim kunci: join dan database besar', () => {
  assert.match(t('optimasi-tiga-algoritma', 0), /^Hash Join/);
  assert.match(t('optimasi-tiga-algoritma', 1), /^Nested Loop/);
  assert.match(t('optimasi-tiga-algoritma', 2), /^Merge Join/);
  assert.match(t('optimasi-hash-batch', 1), /Batches: 4/);
  assert.match(t('besar-brin', 1), /lossy=64/);
  assert.match(t('besar-brin', 2), /lossy=3077/);
  assert.equal(t('besar-ganti-jumlah-shard', 1), '20.0');
});
