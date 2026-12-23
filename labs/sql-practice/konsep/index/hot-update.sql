CREATE TABLE mutasi (
  id INT PRIMARY KEY, rekening INT, nominal NUMERIC, status TEXT
) WITH (fillfactor = 80);
INSERT INTO mutasi SELECT i, i % 500, i, 'BARU' FROM generate_series(1, 10000) i;
CREATE INDEX ON mutasi (status);

BEGIN;
UPDATE mutasi SET nominal = nominal + 1 WHERE id % 10 = 0;

-- Kolom tanpa index: versi baru ditaruh di halaman yang sama, index tidak disentuh (HOT)
SELECT n_tup_upd AS diubah, n_tup_hot_upd AS hot
FROM pg_stat_xact_user_tables WHERE relname = 'mutasi';

UPDATE mutasi SET status = 'SELESAI' WHERE id % 10 = 5;

-- Kolom ber-index: angka hot tidak bertambah, setiap versi baru butuh entri baru di SEMUA index
SELECT n_tup_upd AS diubah, n_tup_hot_upd AS hot
FROM pg_stat_xact_user_tables WHERE relname = 'mutasi';
COMMIT;
