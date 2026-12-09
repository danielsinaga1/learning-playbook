-- Versi 1: subquery terkorelasi dihitung untuk setiap nasabah
EXPLAIN
SELECT c.customer_id, c.name
FROM customers_besar c
WHERE (SELECT COUNT(*) FROM orders_besar o WHERE o.customer_id = c.customer_id) > 9;

-- Versi 2: hitung sekali per nasabah, lalu join
EXPLAIN
SELECT c.customer_id, c.name
FROM customers_besar c
JOIN (SELECT customer_id FROM orders_besar GROUP BY customer_id HAVING COUNT(*) > 9) t
  ON t.customer_id = c.customer_id;
