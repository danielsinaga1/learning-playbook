-- Fungsi pada kunci partisi: semua partisi dibaca
EXPLAIN (COSTS OFF)
SELECT SUM(amount) FROM sales_partisi WHERE EXTRACT(MONTH FROM sale_date) = 3;

-- Rentang pada kunci partisi: hanya sales_2024_03
EXPLAIN (COSTS OFF)
SELECT SUM(amount) FROM sales_partisi
WHERE sale_date >= DATE '2024-03-01' AND sale_date < DATE '2024-04-01';
