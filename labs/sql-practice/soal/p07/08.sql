SELECT DISTINCT o1.customer_id, c.name
FROM orders o1
JOIN orders o2    ON o2.customer_id = o1.customer_id
JOIN customers c  ON c.customer_id  = o1.customer_id
WHERE o1.order_date >= DATE '2024-03-01' AND o1.order_date < DATE '2024-04-01'
  AND o2.order_date >= DATE '2024-02-01' AND o2.order_date < DATE '2024-03-01'
ORDER BY o1.customer_id;
