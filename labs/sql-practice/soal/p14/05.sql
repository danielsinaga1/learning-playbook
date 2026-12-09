-- N+1: 1 query daftar nasabah + 1 query pesanan untuk SETIAP nasabah
-- SELECT customer_id, name FROM customers_besar WHERE city = 'Medan' LIMIT 5;
-- SELECT order_id, amount FROM orders_besar WHERE customer_id = $1;   -- diulang per nasabah

-- Satu query: nasabah beserta ringkasan pesanannya
SELECT c.customer_id, c.name, COUNT(o.order_id) AS pesanan, SUM(o.amount) AS total
FROM (SELECT customer_id, name FROM customers_besar WHERE city = 'Medan' ORDER BY customer_id LIMIT 5) c
LEFT JOIN orders_besar o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.name
ORDER BY c.customer_id;
