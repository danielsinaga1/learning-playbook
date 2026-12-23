// Contoh modul teori di database kecil (toko, teori, kecil). Data besar diuji paralel di konsep-besar.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baca, daftarKonsep, jalankanKonsep, kelompok } from '../src/konsep.ts';
import { samaDenganBeku, teks } from './konsep-bersama.ts';

const pilih = daftarKonsep().filter((k) => kelompok(k) === 'ringan');
const h = await jalankanKonsep((k) => kelompok(k) === 'ringan');
const t = (id: string, ke = 0) => teks(h.hasil, id, ke);

test('semua contoh berjalan dan hasilnya sama dengan yang sudah ditinjau', () => samaDenganBeku(h, pilih.length));

test('id contoh unik dan setiap berkas dipakai', () => {
  const id = daftarKonsep().map((k) => k.id);
  assert.equal(new Set(id).size, id.length);
  for (const k of daftarKonsep()) assert.ok(baca(k.file).trim(), k.file);
});

test('klaim kunci: join, NULL, dan window', () => {
  assert.equal(t('subquery-not-in-null'), '0 | 4 | 4');                  // NOT IN + NULL: 0 baris; dua versi aman: 4
  assert.match(t('optimasi-inner-join-menyaring', 0), /^10$/);
  assert.match(t('optimasi-inner-join-menyaring', 1), /^12$/);
  assert.match(t('optimasi-sargable-aritmetika'), /54545\.45 \| false \| true \| false/);   // konstanta yang dibulatkan salah
});

test('klaim kunci: index, partisi, dan normalisasi', () => {
  assert.equal(t('index-hot-update', 0), '1000 | 1000');
  assert.equal(t('index-hot-update', 1), '2000 | 1000');                  // kolom ber-index: tidak ada HOT baru
  const wal = (ke: number) => Number(/records=(\d+)/.exec(t('index-biaya-tulis', ke))![1]);
  assert.ok(wal(1) > 2 * wal(0), 'tiga index tambahan melipatgandakan catatan WAL');
  assert.match(t('besar-pruning-saat-jalan'), /Subplans Removed: 3/);
  assert.equal(t('desain-unf-ke-3nf', 1), '4 | 0 | 0');                   // lossless
  assert.equal(t('nf-5nf-tiga-proyeksi'), '4 | 5 | 5 | 5 | 4 | 0');
  assert.equal((t('nf-lossy-join').match(/palsu/g) ?? []).length, 2);
  assert.equal(t('produksi-pg-stat-statements', 1).replace(/SELECT /g, ''),
    '50 | 50 | nama FROM nasabah WHERE cif = r.cif\n1 | 50 | cif FROM rekening WHERE id <= $1');   // jejak N+1
});
