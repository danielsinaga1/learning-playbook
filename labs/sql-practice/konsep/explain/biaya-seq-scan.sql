-- Bahan rumus: halaman x seq_page_cost, baris x cpu_tuple_cost, baris x cpu_operator_cost (per kondisi)
SELECT relpages AS halaman, reltuples::int AS baris,
       ROUND(relpages * current_setting('seq_page_cost')::numeric, 0)               AS biaya_baca,
       ROUND(reltuples::numeric * current_setting('cpu_tuple_cost')::numeric, 0)    AS biaya_baris,
       ROUND(reltuples::numeric * current_setting('cpu_operator_cost')::numeric, 0) AS biaya_per_kondisi
FROM pg_class
WHERE relname = 'orders_besar';

-- Tanpa filter: 3077 + 2000
EXPLAIN SELECT * FROM orders_besar;

-- Satu kondisi: 3077 + 2000 + 500
EXPLAIN SELECT * FROM orders_besar WHERE amount > 9990;

-- Dua kondisi: 3077 + 2000 + 2 x 500; hasil lebih sedikit, biaya scan tetap naik
EXPLAIN SELECT * FROM orders_besar WHERE amount > 9990 AND status = 'Pending';
