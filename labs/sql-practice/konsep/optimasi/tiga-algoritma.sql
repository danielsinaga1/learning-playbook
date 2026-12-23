CREATE INDEX idx_orders_customer ON orders_besar (customer_id);

-- Pilihan planner: hash join
EXPLAIN SELECT c.name, o.amount
FROM customers_besar c JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.city = 'Medan';

SET LOCAL enable_hashjoin = off;

-- Hash join dimatikan: nested loop
EXPLAIN SELECT c.name, o.amount
FROM customers_besar c JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.city = 'Medan';

SET LOCAL enable_nestloop = off;

-- Nested loop ikut dimatikan: merge join
EXPLAIN SELECT c.name, o.amount
FROM customers_besar c JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.city = 'Medan';
