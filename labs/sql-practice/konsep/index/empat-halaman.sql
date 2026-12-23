-- Lewat index: akar, cabang, daun, lalu satu halaman tabel
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar WHERE order_id = 123456;

-- Tanpa index pada kolom filter: semua halaman tabel dibaca
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id, amount FROM orders_besar WHERE amount = 7.5;
