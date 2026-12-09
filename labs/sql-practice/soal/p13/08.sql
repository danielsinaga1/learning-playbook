-- Sebaran nasabah ke 4 shard dengan hash dari kunci shard (customer_id)
SELECT ABS(hashint4(customer_id)::bigint) % 4 AS shard, COUNT(*) AS nasabah
FROM customers_besar
GROUP BY 1
ORDER BY 1;
