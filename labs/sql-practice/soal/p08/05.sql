CREATE INDEX idx_orders_date ON orders_besar (order_date);

EXPLAIN
SELECT COUNT(*) FROM orders_besar
WHERE DATE_TRUNC('month', order_date) = DATE '2024-03-01';

EXPLAIN
SELECT COUNT(*) FROM orders_besar
WHERE order_date >= DATE '2024-03-01' AND order_date < DATE '2024-04-01';
