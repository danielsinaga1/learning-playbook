WITH mutasi(id, tanggal, nominal) AS (VALUES
       (1, DATE '2025-03-01', 100), (2, DATE '2025-03-02', 50),
       (3, DATE '2025-03-02', -30), (4, DATE '2025-03-03', 20))
SELECT id, tanggal, nominal,
       SUM(nominal) OVER (ORDER BY tanggal)                              AS frame_bawaan,
       SUM(nominal) OVER (ORDER BY tanggal, id ROWS UNBOUNDED PRECEDING) AS saldo_berjalan
FROM   mutasi
ORDER  BY id;
