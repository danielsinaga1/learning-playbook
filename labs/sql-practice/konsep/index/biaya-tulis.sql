CREATE TABLE mutasi (
  id INT PRIMARY KEY, rekening INT, tanggal DATE, nominal NUMERIC, status TEXT
) WITH (fillfactor = 80);                         -- 20% ruang per halaman untuk versi baru
INSERT INTO mutasi
SELECT i, i % 500, DATE '2026-01-01' + i % 365, i, 'BARU' FROM generate_series(1, 10000) i;

-- 1.000 sisipan, tabel hanya punya primary key
EXPLAIN (ANALYZE, WAL, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
INSERT INTO mutasi
SELECT i, i % 500, DATE '2026-01-01' + i % 365, i, 'BARU' FROM generate_series(10001, 11000) i;

CREATE INDEX ON mutasi (rekening);
CREATE INDEX ON mutasi (tanggal);
CREATE INDEX ON mutasi (status);

-- 1.000 sisipan yang sama setelah ada tiga index tambahan
EXPLAIN (ANALYZE, WAL, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
INSERT INTO mutasi
SELECT i, i % 500, DATE '2026-01-01' + i % 365, i, 'BARU' FROM generate_series(11001, 12000) i;
