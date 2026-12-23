-- Selisih dua arah 0 baris berarti kedua query menghasilkan data yang sama persis
WITH v1 AS (SELECT pl.id, pl.nama FROM pelanggan pl
            LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id WHERE ps.id IS NULL),
     v2 AS (SELECT pl.id, pl.nama FROM pelanggan pl
            WHERE NOT EXISTS (SELECT 1 FROM pesanan ps WHERE ps.pelanggan_id = pl.id))
SELECT COUNT(*) AS baris_berbeda
FROM  ((TABLE v1 EXCEPT ALL TABLE v2) UNION ALL (TABLE v2 EXCEPT ALL TABLE v1)) selisih;
