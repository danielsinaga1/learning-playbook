EXPLAIN (COSTS OFF)
SELECT o.order_id, c.name, o.amount
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE c.city = 'Medan' AND o.order_date >= DATE '2024-12-25';

CREATE INDEX idx_orders_date ON orders_besar (order_date);
EXPLAIN (COSTS OFF)
SELECT o.order_id, c.name, o.amount
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE c.city = 'Medan' AND o.order_date >= DATE '2024-12-25';
