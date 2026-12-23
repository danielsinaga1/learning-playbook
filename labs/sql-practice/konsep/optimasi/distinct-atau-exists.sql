CREATE INDEX idx_orders_customer ON orders_besar (customer_id);

-- Join menggandakan nasabah, lalu DISTINCT membuang gandanya
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT DISTINCT c.customer_id
FROM customers_besar c JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.city = 'Medan';

-- EXISTS: berhenti di pesanan pertama setiap nasabah
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT c.customer_id
FROM customers_besar c
WHERE c.city = 'Medan'
  AND EXISTS (SELECT 1 FROM orders_besar o WHERE o.customer_id = c.customer_id);
