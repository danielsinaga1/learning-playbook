CREATE INDEX idx_orders_status ON orders_besar (status);

-- Sebaran nilai: inilah yang dipakai planner, bukan sekadar jumlah nilai berbeda
SELECT status, COUNT(*) AS baris,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 0) AS persen
FROM orders_besar
GROUP BY status
ORDER BY baris;

-- 2% baris: index dipakai
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar WHERE status = 'Cancelled';

-- 60% baris: planner memilih Seq Scan
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar WHERE status = 'Delivered';
