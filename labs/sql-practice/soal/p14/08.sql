-- 1. Ukur
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT c.name, o.order_id, o.amount
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE o.status = 'Pending' AND o.amount > 9900
ORDER BY o.amount DESC
LIMIT 10;

-- 2. Temukan: Seq Scan orders_besar membuang hampir semua baris
-- 3. Perbaiki: index yang cocok dengan filter dan urutan
CREATE INDEX idx_orders_pending_amount ON orders_besar (amount DESC) WHERE status = 'Pending';

-- 4. Ukur ulang
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT c.name, o.order_id, o.amount
FROM orders_besar o
JOIN customers_besar c ON c.customer_id = o.customer_id
WHERE o.status = 'Pending' AND o.amount > 9900
ORDER BY o.amount DESC
LIMIT 10;
