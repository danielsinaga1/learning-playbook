CREATE INDEX idx_status ON orders_besar (status);
CREATE INDEX idx_date   ON orders_besar (order_date);

-- A. Dua index terpisah: hasilnya digabung di memori, lalu tabel tetap dibaca
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT COUNT(*) FROM orders_besar WHERE status = 'Cancelled' AND order_date >= DATE '2024-07-01';

DROP INDEX idx_status;
DROP INDEX idx_date;
CREATE INDEX idx_date_status ON orders_besar (order_date, status);

-- B. Satu index gabungan, kolom rentang di depan: semua entri setengah tahun itu dilewati
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT COUNT(*) FROM orders_besar WHERE status = 'Cancelled' AND order_date >= DATE '2024-07-01';

DROP INDEX idx_date_status;
CREATE INDEX idx_status_date ON orders_besar (status, order_date);

-- C. Satu index gabungan, kolom kesetaraan di depan: hanya entri yang cocok yang dibaca
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT COUNT(*) FROM orders_besar WHERE status = 'Cancelled' AND order_date >= DATE '2024-07-01';
