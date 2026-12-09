-- Semua pesanan 2024 sekaligus: sekitar 100 ribu baris dikirim ke aplikasi
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id, order_date, amount
FROM orders_besar
WHERE order_date >= DATE '2024-01-01';

-- Per halaman, berurutan lewat index
CREATE INDEX idx_orders_date_id ON orders_besar (order_date, order_id);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_id, order_date, amount
FROM orders_besar
WHERE order_date >= DATE '2024-01-01'
ORDER BY order_date, order_id
LIMIT 20;
