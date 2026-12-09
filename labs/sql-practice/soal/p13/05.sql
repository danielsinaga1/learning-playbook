CREATE MATERIALIZED VIEW mv_penjualan_bulanan AS
SELECT c.segment, DATE_TRUNC('month', o.order_date)::date AS bulan,
       SUM(o.amount) AS total, COUNT(*) AS pesanan
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
GROUP BY 1, 2;

CREATE UNIQUE INDEX ON mv_penjualan_bulanan (segment, bulan);   -- syarat REFRESH ... CONCURRENTLY

SELECT segment, total, pesanan FROM mv_penjualan_bulanan WHERE bulan = DATE '2024-12-01' ORDER BY segment;

-- Pesanan baru tidak terlihat sampai view di-refresh
INSERT INTO orders_besar VALUES (200001, 1, DATE '2024-12-31', 'Delivered', 1000000, 'baru');
SELECT total FROM mv_penjualan_bulanan WHERE segment = 'retail' AND bulan = DATE '2024-12-01';
REFRESH MATERIALIZED VIEW mv_penjualan_bulanan;
SELECT total FROM mv_penjualan_bulanan WHERE segment = 'retail' AND bulan = DATE '2024-12-01';
