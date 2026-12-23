-- work_mem 4MB (bawaan): hash table muat di memori, Batches 1
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.order_id, i.product_id
FROM orders_besar o JOIN order_items_besar i ON i.order_id = o.order_id;

SET LOCAL work_mem = '1MB';

-- work_mem 1MB: data dibagi 4 batch dan ditulis ke berkas sementara
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.order_id, i.product_id
FROM orders_besar o JOIN order_items_besar i ON i.order_id = o.order_id;
