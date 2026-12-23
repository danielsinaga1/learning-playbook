CREATE INDEX idx_orders_amount ON orders_besar (amount);

-- Dengan LIMIT: berhenti setelah 10 entri index
EXPLAIN SELECT order_id, amount FROM orders_besar ORDER BY amount LIMIT 10;

-- Tanpa LIMIT, tabel dianggap muat di cache: index masih menang
EXPLAIN SELECT order_id, amount FROM orders_besar ORDER BY amount;

SET LOCAL effective_cache_size = '8MB';

-- Tanpa LIMIT, cache dianggap kecil: Seq Scan + Sort lebih murah daripada 200 ribu baca acak
EXPLAIN SELECT order_id, amount FROM orders_besar ORDER BY amount;
