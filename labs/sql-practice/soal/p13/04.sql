-- Dasbor: 50 pesanan Pending terbaru
EXPLAIN (COSTS OFF)
SELECT * FROM orders_besar WHERE status = 'Pending' ORDER BY order_date DESC LIMIT 50;

CREATE INDEX idx_orders_pending ON orders_besar (order_date DESC) INCLUDE (order_id, amount)
  WHERE status = 'Pending';
EXPLAIN (COSTS OFF)
SELECT order_id, order_date, amount FROM orders_besar WHERE status = 'Pending' ORDER BY order_date DESC LIMIT 50;
