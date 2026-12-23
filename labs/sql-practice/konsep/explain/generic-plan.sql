CREATE INDEX idx_orders_status ON orders_besar (status);

-- Query dari pg_stat_statements berisi $1: tetap bisa di-EXPLAIN (PostgreSQL 16+)
EXPLAIN (GENERIC_PLAN) SELECT order_id FROM orders_besar WHERE status = $1;

-- Dengan nilai nyata, planner memakai frekuensi nilai itu
EXPLAIN SELECT order_id FROM orders_besar WHERE status = 'Cancelled';
