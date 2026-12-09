EXPLAIN (COSTS OFF)
SELECT o.order_id, c.name, p.product_name, i.quantity
FROM orders_besar o
JOIN customers_besar   c ON c.customer_id = o.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
JOIN products_besar    p ON p.product_id  = i.product_id
WHERE o.order_date >= DATE '2024-12-25' AND c.city = 'Medan';

CREATE INDEX idx_orders_date ON orders_besar (order_date);
CREATE INDEX idx_items_order ON order_items_besar (order_id);
EXPLAIN (COSTS OFF)
SELECT o.order_id, c.name, p.product_name, i.quantity
FROM orders_besar o
JOIN customers_besar   c ON c.customer_id = o.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
JOIN products_besar    p ON p.product_id  = i.product_id
WHERE o.order_date >= DATE '2024-12-25' AND c.city = 'Medan';
