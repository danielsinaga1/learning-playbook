-- hash % jumlah_shard: menambah satu shard memindahkan hampir semua kunci
WITH kunci AS (
  SELECT ABS(hashint8(customer_id)::bigint) AS h FROM customers_besar
)
SELECT COUNT(*) AS nasabah,
       ROUND(100.0 * COUNT(*) FILTER (WHERE h % 4 <> h % 5) / COUNT(*), 1) AS persen_pindah
FROM kunci;

-- 256 slot tetap + tabel peta slot -> shard: hanya slot yang dipindah ke shard baru
WITH kunci AS (
  SELECT ABS(hashint8(customer_id)::bigint) % 256 AS slot FROM customers_besar
), peta AS (
  SELECT s AS slot, s % 4 AS shard_lama,
         CASE WHEN s % 20 < 4 THEN 4 ELSE s % 4 END AS shard_baru   -- 1 dari 5 slot pindah ke shard 4
  FROM generate_series(0, 255) s
)
SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE shard_lama <> shard_baru) / COUNT(*), 1) AS persen_pindah
FROM kunci JOIN peta USING (slot);
