CREATE INDEX idx_orders_customer ON orders_besar (customer_id);
CREATE INDEX idx_orders_amount   ON orders_besar (amount);

-- OR antar kolom di SATU tabel: dua index digabung (BitmapOr)
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT order_id FROM orders_besar WHERE customer_id = 777 OR amount > 9995;

-- OR antar DUA tabel: semua pasangan dibentuk dulu, baru disaring
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.order_id
FROM orders_besar o JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE c.name = 'Nasabah 777' OR o.amount > 9995;

-- Dipecah dengan UNION: setiap cabang memakai index-nya sendiri
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.order_id
FROM orders_besar o JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE c.name = 'Nasabah 777'
UNION
SELECT o.order_id FROM orders_besar o WHERE o.amount > 9995;
