CREATE INDEX idx_orders_customer ON orders_besar (customer_id);

EXPLAIN (COSTS OFF)
SELECT c.segment, o.status, COUNT(*) AS jumlah
FROM customers_besar c
JOIN orders_besar o ON o.customer_id = c.customer_id
WHERE c.city = 'Medan' AND c.customer_id < 500
GROUP BY c.segment, o.status
ORDER BY jumlah DESC
LIMIT 5;
