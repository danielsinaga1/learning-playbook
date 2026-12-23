-- Satu gaji direktur menarik rata-rata jauh dari gaji "umumnya"
SELECT ROUND(AVG(gaji))                                       AS rata_rata,
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gaji)      AS median,
       MODE() WITHIN GROUP (ORDER BY gaji)                    AS modus,
       PERCENTILE_DISC(0.9) WITHIN GROUP (ORDER BY gaji)      AS p90
FROM   (VALUES (5000000), (5500000), (5500000), (6000000), (90000000)) AS t(gaji);
