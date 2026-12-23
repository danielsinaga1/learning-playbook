CREATE INDEX idx_orders_customer ON orders_besar (customer_id);

-- actual rows di sisi dalam adalah RATA-RATA per loop: kalikan dengan loops
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT c.name, o.order_id
FROM customers_besar c
JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.customer_id BETWEEN 1 AND 20;
