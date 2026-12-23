CREATE INDEX idx_status_customer ON orders_besar (status, customer_id);

-- Kolom depan hanya punya 4 nilai berbeda: PostgreSQL 18+ melompat per nilai (skip scan)
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id FROM orders_besar WHERE customer_id = 777;

DROP INDEX idx_status_customer;
CREATE INDEX idx_amount_customer ON orders_besar (amount, customer_id);

-- Kolom depan punya 100.000 nilai berbeda: seluruh index tetap dibaca
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id FROM orders_besar WHERE customer_id = 777;
