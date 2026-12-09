-- Filter ditulis di luar subquery, tetapi didorong ke scan masing-masing tabel
EXPLAIN (COSTS OFF)
SELECT * FROM (
  SELECT c.customer_id, c.city, o.order_id, o.amount
  FROM customers_besar c
  JOIN orders_besar o ON o.customer_id = c.customer_id
) t
WHERE t.city = 'Medan' AND t.customer_id < 100;

-- Window function menghalangi pushdown filter pada kolom selain PARTITION BY
EXPLAIN (COSTS OFF)
SELECT * FROM (
  SELECT customer_id, order_id, amount,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rn
  FROM orders_besar
) t
WHERE t.amount > 9990;

-- Filter pada kolom PARTITION BY tetap bisa didorong ke bawah
EXPLAIN (COSTS OFF)
SELECT * FROM (
  SELECT customer_id, order_id, amount,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rn
  FROM orders_besar
) t
WHERE t.customer_id = 123;
