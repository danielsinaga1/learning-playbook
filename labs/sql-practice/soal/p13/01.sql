CREATE TABLE sales_partisi (
  sale_id   bigint         NOT NULL,
  sale_date date           NOT NULL,
  amount    numeric(12, 2) NOT NULL
) PARTITION BY RANGE (sale_date);

DO $$
BEGIN
  FOR m IN 0..11 LOOP
    EXECUTE format('CREATE TABLE %I PARTITION OF sales_partisi FOR VALUES FROM (%L) TO (%L)',
                   'sales_2024_' || lpad((m + 1)::text, 2, '0'),
                   (DATE '2024-01-01' + make_interval(months => m))::date,
                   (DATE '2024-01-01' + make_interval(months => m + 1))::date);
  END LOOP;
END $$;
CREATE TABLE sales_lainnya PARTITION OF sales_partisi DEFAULT;

INSERT INTO sales_partisi
SELECT order_id, order_date, amount FROM orders_besar
WHERE order_date >= DATE '2024-01-01' AND order_date < DATE '2025-01-01';

SELECT tableoid::regclass AS partisi, COUNT(*) AS baris
FROM sales_partisi
GROUP BY 1
ORDER BY 1;
