EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF, SUMMARY OFF)
SELECT c.city, COUNT(*) AS jumlah, SUM(o.amount) AS total
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE o.order_date >= DATE '2024-12-01'
GROUP BY c.city
ORDER BY total DESC
LIMIT 3;
