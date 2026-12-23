-- Tanggal 4 sampai 7 tidak punya data
WITH harian(tanggal, nilai) AS (VALUES
       (DATE '2025-03-01', 10), (DATE '2025-03-02', 20), (DATE '2025-03-03', 30),
       (DATE '2025-03-08', 40), (DATE '2025-03-09', 50))
SELECT tanggal, nilai,
       ROUND(AVG(nilai) OVER (ORDER BY tanggal ROWS 2 PRECEDING), 1)                    AS "3 baris",
       ROUND(AVG(nilai) OVER (ORDER BY tanggal RANGE INTERVAL '2 days' PRECEDING), 1)   AS "3 hari"
FROM   harian
ORDER  BY tanggal;
