-- work_mem bawaan 4MB: sort tumpah ke disk
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar ORDER BY amount;

SET LOCAL work_mem = '32MB';

-- Cukup memori: sort selesai di RAM, tanpa temp read/written
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar ORDER BY amount;

-- Hanya perlu 10 teratas: heap kecil, tidak menyimpan semua baris
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar ORDER BY amount LIMIT 10;
