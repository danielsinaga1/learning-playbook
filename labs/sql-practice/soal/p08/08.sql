-- Sebelum: fungsi pada kolom tanggal
EXPLAIN (COSTS OFF)
SELECT c.segment, DATE_TRUNC('month', o.order_date) AS bulan, SUM(o.amount) AS total
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE EXTRACT(YEAR FROM o.order_date) = 2024 AND EXTRACT(QUARTER FROM o.order_date) = 4
GROUP BY 1, 2;

-- Sesudah: rentang tanggal + index yang memuat kolom yang dijumlahkan
CREATE INDEX idx_orders_date_cover ON orders_besar (order_date) INCLUDE (customer_id, amount);
EXPLAIN (COSTS OFF)
SELECT c.segment, DATE_TRUNC('month', o.order_date) AS bulan, SUM(o.amount) AS total
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
GROUP BY 1, 2;
