EXPLAIN (COSTS OFF)
SELECT c.customer_id FROM customers_besar c
WHERE c.customer_id IN (SELECT o.customer_id FROM orders_besar o WHERE o.status = 'Cancelled');

EXPLAIN (COSTS OFF)
SELECT c.customer_id FROM customers_besar c
WHERE EXISTS (SELECT 1 FROM orders_besar o WHERE o.customer_id = c.customer_id AND o.status = 'Cancelled');

-- Versi negatif
EXPLAIN (COSTS OFF)
SELECT c.customer_id FROM customers_besar c
WHERE c.customer_id NOT IN (SELECT o.customer_id FROM orders_besar o WHERE o.status = 'Cancelled');

EXPLAIN (COSTS OFF)
SELECT c.customer_id FROM customers_besar c
WHERE NOT EXISTS (SELECT 1 FROM orders_besar o WHERE o.customer_id = c.customer_id AND o.status = 'Cancelled');

-- Bila kolom subquery bisa NULL, NOT IN tidak bisa diubah menjadi anti join
EXPLAIN (COSTS OFF)
SELECT c.customer_id FROM customers_besar c
WHERE c.customer_id NOT IN (SELECT NULLIF(o.customer_id, 0) FROM orders_besar o WHERE o.status = 'Cancelled');
