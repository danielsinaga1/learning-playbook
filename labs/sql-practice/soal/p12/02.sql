CREATE INDEX idx_orders_status ON orders_besar (status);

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar WHERE status = 'Pending' OR status = 'Cancelled';

EXPLAIN (COSTS OFF)
SELECT order_id FROM orders_besar WHERE status IN ('Pending', 'Cancelled');
