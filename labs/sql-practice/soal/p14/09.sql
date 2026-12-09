-- Laporan Q4 2024: pendapatan per kategori produk dari nasabah prioritas
EXPLAIN (COSTS OFF)
SELECT p.category, SUM(i.quantity * p.price) AS pendapatan
FROM orders_besar o
JOIN customers_besar   c ON c.customer_id = o.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
JOIN products_besar    p ON p.product_id  = i.product_id
WHERE c.segment = 'prioritas'
  AND o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
GROUP BY p.category
ORDER BY pendapatan DESC;

CREATE INDEX idx_orders_date_cust ON orders_besar (order_date) INCLUDE (customer_id);
CREATE INDEX idx_items_order      ON order_items_besar (order_id) INCLUDE (product_id, quantity);
EXPLAIN (COSTS OFF)
SELECT p.category, SUM(i.quantity * p.price) AS pendapatan
FROM orders_besar o
JOIN customers_besar   c ON c.customer_id = o.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
JOIN products_besar    p ON p.product_id  = i.product_id
WHERE c.segment = 'prioritas'
  AND o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
GROUP BY p.category
ORDER BY pendapatan DESC;

-- Kategori teratas (di data uji, nasabah prioritas hanya membeli dari dua kategori)
SELECT p.category, SUM(i.quantity * p.price) AS pendapatan
FROM orders_besar o
JOIN customers_besar   c ON c.customer_id = o.customer_id
JOIN order_items_besar i ON i.order_id    = o.order_id
JOIN products_besar    p ON p.product_id  = i.product_id
WHERE c.segment = 'prioritas'
  AND o.order_date >= DATE '2024-10-01' AND o.order_date < DATE '2025-01-01'
GROUP BY p.category
ORDER BY pendapatan DESC
LIMIT 5;
