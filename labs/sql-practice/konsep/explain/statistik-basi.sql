CREATE TABLE impor AS SELECT * FROM orders_besar WHERE order_id <= 1000;
CREATE INDEX idx_impor_status ON impor (status);
ANALYZE impor;

-- Muat 59.000 baris berstatus baru; statistik belum tahu
INSERT INTO impor
SELECT order_id, customer_id, order_date, 'Refund', amount, note
FROM orders_besar WHERE order_id BETWEEN 1001 AND 60000;

-- Sebelum ANALYZE: perkiraan 1 baris
EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF, SUMMARY OFF)
SELECT i.order_id, c.name
FROM impor i JOIN customers_besar c ON c.customer_id = i.customer_id
WHERE i.status = 'Refund';

SET LOCAL default_statistics_target = 1000;
ANALYZE impor;

-- Sesudah ANALYZE: perkiraan tepat, bentuk join berubah
EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF, SUMMARY OFF)
SELECT i.order_id, c.name
FROM impor i JOIN customers_besar c ON c.customer_id = i.customer_id
WHERE i.status = 'Refund';
