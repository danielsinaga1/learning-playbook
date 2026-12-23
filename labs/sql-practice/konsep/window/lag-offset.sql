WITH penjualan(kuartal, nilai) AS (VALUES
       ('2024-Q1', 100), ('2024-Q2', 120), ('2024-Q3', 90), ('2024-Q4', 150), ('2025-Q1', 130), ('2025-Q2', 180))
SELECT kuartal, nilai,
       LAG(nilai)       OVER w AS sebelumnya,
       LAG(nilai, 1, 0) OVER w AS dengan_bawaan_0,
       LAG(nilai, 4)    OVER w AS kuartal_sama_tahun_lalu,
       ROUND(100.0 * (nilai - LAG(nilai, 4) OVER w) / NULLIF(LAG(nilai, 4) OVER w, 0), 1) AS yoy_persen
FROM   penjualan
WINDOW w AS (ORDER BY kuartal)
ORDER  BY kuartal;
