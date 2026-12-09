-- 1. Lihat rencana dan berapa baris yang benar-benar dibaca
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id, amount FROM orders_besar WHERE amount > 9990;

-- 2. Perbaiki: index pada kolom filter, lalu ukur ulang
CREATE INDEX idx_orders_amount ON orders_besar (amount);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id, amount FROM orders_besar WHERE amount > 9990;
