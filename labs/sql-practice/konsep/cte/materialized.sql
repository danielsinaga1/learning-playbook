-- CTE yang dirujuk sekali digabung ke query luar: filter sampai ke index
EXPLAIN (COSTS OFF)
WITH p AS (SELECT * FROM orders_besar)
SELECT * FROM p WHERE order_id = 10;

-- MATERIALIZED memaksa CTE dihitung utuh dulu, baru disaring
EXPLAIN (COSTS OFF)
WITH p AS MATERIALIZED (SELECT * FROM orders_besar)
SELECT * FROM p WHERE order_id = 10;
