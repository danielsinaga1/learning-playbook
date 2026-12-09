CREATE INDEX idx_items_order ON order_items_besar (order_id);

EXPLAIN (COSTS OFF)
SELECT o.order_id, o.amount, i.quantity
FROM orders_besar o
JOIN order_items_besar i ON i.order_id = o.order_id
ORDER BY o.order_id;
