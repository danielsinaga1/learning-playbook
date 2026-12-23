CREATE TABLE mutasi (id BIGINT, tanggal DATE NOT NULL) PARTITION BY RANGE (tanggal);
CREATE TABLE mutasi_q1 PARTITION OF mutasi FOR VALUES FROM ('2026-01-01') TO ('2026-04-01');
CREATE TABLE mutasi_q2 PARTITION OF mutasi FOR VALUES FROM ('2026-04-01') TO ('2026-07-01');
CREATE TABLE mutasi_q3 PARTITION OF mutasi FOR VALUES FROM ('2026-07-01') TO ('2026-10-01');
CREATE TABLE mutasi_q4 PARTITION OF mutasi FOR VALUES FROM ('2026-10-01') TO ('2027-01-01');
INSERT INTO mutasi SELECT i, DATE '2026-01-01' + i % 365 FROM generate_series(1, 3650) i;

SET plan_cache_mode = force_generic_plan;
PREPARE hitung (DATE) AS SELECT COUNT(*) FROM mutasi WHERE tanggal >= $1;

-- Prepared statement dengan rencana generik: nilai $1 baru diketahui saat eksekusi, tiga partisi dibuang saat itu
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF) EXECUTE hitung ('2026-10-15');
