WITH impor(pelanggan_id) AS (VALUES (1), (2), (NULL))
SELECT (SELECT COUNT(*) FROM pelanggan
        WHERE id NOT IN (SELECT pelanggan_id FROM impor))                                  AS "NOT IN",
       (SELECT COUNT(*) FROM pelanggan pl
        WHERE NOT EXISTS (SELECT 1 FROM impor i WHERE i.pelanggan_id = pl.id))             AS "NOT EXISTS",
       (SELECT COUNT(*) FROM pelanggan
        WHERE id NOT IN (SELECT pelanggan_id FROM impor WHERE pelanggan_id IS NOT NULL))   AS "NOT IN tanpa NULL";
