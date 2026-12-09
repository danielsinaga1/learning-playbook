-- Sebelum: join semua, baru agregasi; join ke order_items tidak dibutuhkan untuk total
EXPLAIN (COSTS OFF)
SELECT c.customer_id, c.name, SUM(o.amount) AS total
FROM customers_besar c
JOIN orders_besar o      ON o.customer_id = c.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
WHERE c.city = 'Medan'
  AND o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
GROUP BY c.customer_id, c.name
ORDER BY total DESC
LIMIT 10;

-- Sesudah: agregasi pesanan dulu (index memuat kolom yang dibutuhkan), lalu join nasabah
CREATE INDEX idx_orders_date_cover ON orders_besar (order_date) INCLUDE (customer_id, amount);
EXPLAIN (COSTS OFF)
WITH total_q4 AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders_besar
  WHERE order_date >= DATE '2024-10-01' AND order_date < DATE '2025-01-01'
  GROUP BY customer_id
)
SELECT c.customer_id, c.name, t.total
FROM total_q4 t
JOIN customers_besar c ON c.customer_id = t.customer_id
WHERE c.city = 'Medan'
ORDER BY t.total DESC
LIMIT 10;

-- Bukti hasilnya sama
SELECT COUNT(*) AS selisih FROM (
  (SELECT c.customer_id, SUM(o.amount) FROM customers_besar c
   JOIN orders_besar o ON o.customer_id = c.customer_id
   JOIN order_items_besar i ON i.order_id = o.order_id
   WHERE c.city = 'Medan' AND o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
   GROUP BY c.customer_id)
  EXCEPT
  (SELECT t.customer_id, t.total FROM (
     SELECT customer_id, SUM(amount) AS total FROM orders_besar
     WHERE order_date >= DATE '2024-10-01' AND order_date < DATE '2025-01-01'
     GROUP BY customer_id) t
   JOIN customers_besar c ON c.customer_id = t.customer_id
   WHERE c.city = 'Medan')
) beda;
