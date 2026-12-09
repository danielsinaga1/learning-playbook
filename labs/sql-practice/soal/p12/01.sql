CREATE INDEX idx_orders_date ON orders_besar (order_date);

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar
WHERE EXTRACT(YEAR FROM order_date) = 2024 AND EXTRACT(MONTH FROM order_date) = 3;

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar
WHERE order_date >= DATE '2024-03-01' AND order_date < DATE '2024-04-01';
