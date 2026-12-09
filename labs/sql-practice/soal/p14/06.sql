-- Query terpanas: 5 pesanan terbaru satu nasabah, dipanggil ratusan kali per detik
EXPLAIN (COSTS OFF)
SELECT order_date, amount, status FROM orders_besar WHERE customer_id = 777 ORDER BY order_date DESC LIMIT 5;

CREATE INDEX idx_orders_customer_date ON orders_besar (customer_id, order_date DESC) INCLUDE (amount, status);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT order_date, amount, status FROM orders_besar WHERE customer_id = 777 ORDER BY order_date DESC LIMIT 5;
