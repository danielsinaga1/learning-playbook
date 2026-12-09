-- Ekspresi pada kolom: planner menebak sepertiga baris
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id FROM orders_besar WHERE amount * 2 > 19980;

-- Ditulis ulang: statistik kolom amount bisa dipakai
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id FROM orders_besar WHERE amount > 9990;
