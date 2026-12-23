WITH kiri(k)  AS (VALUES ('A'), ('A'), ('B')),
     kanan(k) AS (VALUES ('A'), ('A'), ('A'), ('C'))
SELECT 'INNER' AS jenis, COUNT(*) AS baris FROM kiri JOIN kanan USING (k)
UNION ALL SELECT 'LEFT',  COUNT(*) FROM kiri LEFT  JOIN kanan USING (k)
UNION ALL SELECT 'RIGHT', COUNT(*) FROM kiri RIGHT JOIN kanan USING (k)
UNION ALL SELECT 'FULL',  COUNT(*) FROM kiri FULL  JOIN kanan USING (k)
UNION ALL SELECT 'CROSS', COUNT(*) FROM kiri CROSS JOIN kanan;
