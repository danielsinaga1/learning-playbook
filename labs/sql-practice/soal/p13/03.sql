-- OFFSET: membaca lalu membuang 40.000 baris dulu
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT product_id, product_name FROM products_besar ORDER BY product_id LIMIT 20 OFFSET 40000;

-- Keyset: lanjut dari id terakhir halaman sebelumnya
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT product_id, product_name FROM products_besar WHERE product_id > 40000 ORDER BY product_id LIMIT 20;
