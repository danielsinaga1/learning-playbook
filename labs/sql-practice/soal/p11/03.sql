CREATE INDEX idx_orders_customer ON orders_besar (customer_id);

-- Sedikit baris di sisi luar + index di sisi dalam: Nested Loop
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT c.name, o.order_id
FROM customers_besar c
JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.customer_id BETWEEN 1 AND 5;

-- Banyak baris di kedua sisi: Hash Join
EXPLAIN (COSTS OFF)
SELECT c.segment, COUNT(*)
FROM customers_besar c
JOIN orders_besar o ON o.customer_id = c.customer_id
GROUP BY c.segment;
