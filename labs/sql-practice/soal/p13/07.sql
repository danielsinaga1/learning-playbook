ALTER TABLE orders_besar ADD COLUMN diarsipkan boolean NOT NULL DEFAULT false;
CREATE TEMP TABLE log_batch (batch int, baris int);

DO $$
DECLARE
  n int;
  ke int := 0;
BEGIN
  LOOP
    UPDATE orders_besar
    SET diarsipkan = true
    WHERE order_id IN (SELECT order_id FROM orders_besar
                       WHERE order_date < DATE '2024-01-01' AND NOT diarsipkan
                       ORDER BY order_id
                       LIMIT 50000);
    GET DIAGNOSTICS n = ROW_COUNT;
    EXIT WHEN n = 0;
    ke := ke + 1;
    INSERT INTO log_batch VALUES (ke, n);
  END LOOP;
END $$;

SELECT batch, baris FROM log_batch ORDER BY batch;
