/**
 * Skenario konkurensi untuk modul Transaksi & Konkurensi. Setiap langkah dijalankan berurutan di sesi A atau B
 * (dua proses psql ke PostgreSQL sungguhan). Langkah yang menunggu kunci dicatat, lalu dilanjutkan saat kuncinya lepas.
 */
export type Skenario = { id: string; siapkan: string; langkah: [sesi: 'A' | 'B', sql: string][]; akhir?: string };

const rekening = (...isi: string[]) => `CREATE TABLE rekening (id INT PRIMARY KEY, pemilik TEXT, saldo NUMERIC(14,2) NOT NULL);
INSERT INTO rekening VALUES ${isi.join(', ')};`;
const satu = rekening("(1, 'Andi', 1000)");
const dua = rekening("(1, 'Andi', 1000)", "(2, 'Budi', 1000)");
const saldo = 'SELECT id, saldo FROM rekening ORDER BY id;';

export const SKENARIO: Skenario[] = [
  {
    id: 'lost-update',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['B', 'BEGIN;'],
      ['B', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['A', 'UPDATE rekening SET saldo = 900 WHERE id = 1;'],
      ['A', 'COMMIT;'],
      ['B', 'UPDATE rekening SET saldo = 800 WHERE id = 1;'],
      ['B', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'update-atomik',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 100 WHERE id = 1 AND saldo >= 100 RETURNING saldo;'],
      ['B', 'UPDATE rekening SET saldo = saldo - 200 WHERE id = 1 AND saldo >= 200 RETURNING saldo;'],
      ['A', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'select-for-update',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1 FOR UPDATE;'],
      ['B', 'BEGIN;'],
      ['B', 'SELECT saldo FROM rekening WHERE id = 1 FOR UPDATE;'],
      ['A', 'UPDATE rekening SET saldo = 900 WHERE id = 1;'],
      ['A', 'COMMIT;'],
      ['B', 'UPDATE rekening SET saldo = 700 WHERE id = 1;'],
      ['B', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'read-committed',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN ISOLATION LEVEL READ COMMITTED;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = 500 WHERE id = 1;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['A', 'COMMIT;'],
    ],
  },
  {
    id: 'repeatable-read',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN ISOLATION LEVEL REPEATABLE READ;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = 500 WHERE id = 1;'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 100 WHERE id = 1;'],
      ['A', 'ROLLBACK;'],
    ],
    akhir: saldo,
  },
  {
    id: 'write-skew',
    siapkan: dua,
    langkah: [
      ['A', 'BEGIN ISOLATION LEVEL REPEATABLE READ;'],
      ['B', 'BEGIN ISOLATION LEVEL REPEATABLE READ;'],
      ['A', 'SELECT SUM(saldo) AS total FROM rekening;'],
      ['B', 'SELECT SUM(saldo) AS total FROM rekening;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 1500 WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = saldo - 1500 WHERE id = 2;'],
      ['A', 'COMMIT;'],
      ['B', 'COMMIT;'],
    ],
    akhir: 'SELECT SUM(saldo) AS total FROM rekening;',
  },
  {
    id: 'serializable',
    siapkan: dua,
    langkah: [
      ['A', 'BEGIN ISOLATION LEVEL SERIALIZABLE;'],
      ['B', 'BEGIN ISOLATION LEVEL SERIALIZABLE;'],
      ['A', 'SELECT SUM(saldo) AS total FROM rekening;'],
      ['B', 'SELECT SUM(saldo) AS total FROM rekening;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 1500 WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = saldo - 1500 WHERE id = 2;'],
      ['A', 'COMMIT;'],
      ['B', 'COMMIT;'],
    ],
    akhir: 'SELECT SUM(saldo) AS total FROM rekening;',
  },
  {
    id: 'deadlock',
    siapkan: dua,
    langkah: [
      ['A', 'BEGIN;'],
      ['B', 'BEGIN;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 100 WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = saldo - 50 WHERE id = 2;'],
      ['A', 'UPDATE rekening SET saldo = saldo + 100 WHERE id = 2;'],
      ['B', 'UPDATE rekening SET saldo = saldo + 50 WHERE id = 1;'],
      ['B', 'ROLLBACK;'],
      ['A', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'urutan-kunci',
    siapkan: dua,
    langkah: [
      ['A', 'BEGIN;'],
      ['B', 'BEGIN;'],
      ['A', 'SELECT id FROM rekening WHERE id IN (1, 2) ORDER BY id FOR UPDATE;'],
      ['B', 'SELECT id FROM rekening WHERE id IN (2, 1) ORDER BY id FOR UPDATE;'],
      ['A', 'UPDATE rekening SET saldo = saldo + CASE id WHEN 1 THEN -100 ELSE 100 END WHERE id IN (1, 2);'],
      ['A', 'COMMIT;'],
      ['B', 'UPDATE rekening SET saldo = saldo + CASE id WHEN 2 THEN -50 ELSE 50 END WHERE id IN (1, 2);'],
      ['B', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'skip-locked',
    siapkan: `CREATE TABLE antrean (id INT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'baru');
INSERT INTO antrean (id) VALUES (1), (2), (3);`,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', "SELECT id FROM antrean WHERE status = 'baru' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;"],
      ['B', 'BEGIN;'],
      ['B', "SELECT id FROM antrean WHERE status = 'baru' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;"],
      ['B', 'SELECT id FROM antrean WHERE id = 1 FOR UPDATE NOWAIT;'],
      ['B', 'ROLLBACK;'],
      ['A', "UPDATE antrean SET status = 'selesai' WHERE id = 1;"],
      ['A', 'COMMIT;'],
    ],
  },
  {
    id: 'lock-timeout',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 100 WHERE id = 1;'],
      ['B', "SET lock_timeout = '200ms';"],
      ['B', 'UPDATE rekening SET saldo = saldo - 200 WHERE id = 1;'],
      ['A', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'idempotency',
    siapkan: 'CREATE TABLE pembayaran (kunci_idempotensi TEXT PRIMARY KEY, nominal NUMERIC(14,2) NOT NULL);',
    langkah: [
      ['A', 'BEGIN;'],
      ['A', "INSERT INTO pembayaran VALUES ('PAY-77', 250000) ON CONFLICT DO NOTHING RETURNING kunci_idempotensi;"],
      ['B', "INSERT INTO pembayaran VALUES ('PAY-77', 250000) ON CONFLICT DO NOTHING RETURNING kunci_idempotensi;"],
      ['A', 'COMMIT;'],
    ],
    akhir: 'SELECT COUNT(*) AS jumlah_pembayaran FROM pembayaran;',
  },
  {
    id: 'cari-pemblokir',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'UPDATE rekening SET saldo = saldo - 100 WHERE id = 1;'],
      ['B', 'UPDATE rekening SET saldo = saldo - 200 WHERE id = 1;'],
      ['A', 'SELECT application_name AS sesi, wait_event_type, wait_event, pg_blocking_pids(pid) = ARRAY[pg_backend_pid()] AS diblokir_sesi_ini FROM pg_stat_activity WHERE datname = current_database() AND cardinality(pg_blocking_pids(pid)) > 0;'],
      ['A', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'batas-waktu',
    siapkan: satu,
    langkah: [
      ['A', "SET statement_timeout = '300ms';"],
      ['A', 'BEGIN;'],
      ['A', 'UPDATE rekening SET saldo = 0 WHERE id = 1;'],
      ['A', 'SELECT pg_sleep(5);'],
      ['A', 'SELECT saldo FROM rekening WHERE id = 1;'],
      ['A', 'COMMIT;'],
    ],
    akhir: saldo,
  },
  {
    id: 'migrasi-antre',
    siapkan: satu,
    langkah: [
      ['A', 'BEGIN;'],
      ['A', 'SELECT COUNT(*) AS baris FROM rekening;'],
      ['B', "SET lock_timeout = '300ms';"],
      ['B', 'ALTER TABLE rekening ADD COLUMN catatan TEXT;'],
      ['A', 'COMMIT;'],
      ['B', 'ALTER TABLE rekening ADD COLUMN catatan TEXT;'],
    ],
  },
];
