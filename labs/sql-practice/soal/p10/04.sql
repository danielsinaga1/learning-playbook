EXPLAIN
SELECT c.city, COUNT(*) AS orders, SUM(o.amount) AS total
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE o.status = 'Delivered'
GROUP BY c.city
ORDER BY total DESC;
