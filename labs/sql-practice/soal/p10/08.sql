EXPLAIN (COSTS OFF)
SELECT order_id, order_date, amount
FROM orders_besar
WHERE status = 'Pending'
ORDER BY order_date DESC
LIMIT 10;

CREATE INDEX idx_orders_status_date ON orders_besar (status, order_date DESC);
EXPLAIN (COSTS OFF)
SELECT order_id, order_date, amount
FROM orders_besar
WHERE status = 'Pending'
ORDER BY order_date DESC
LIMIT 10;
