CREATE INDEX idx_orders_date ON orders_besar (order_date);

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar WHERE order_date + 7 > DATE '2024-12-31';

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar WHERE order_date > DATE '2024-12-24';
