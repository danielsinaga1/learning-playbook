WITH akses(nasabah, waktu) AS (VALUES
       (1, TIMESTAMP '2025-03-01 09:00'), (1, TIMESTAMP '2025-03-01 09:10'), (1, TIMESTAMP '2025-03-01 09:50'),
       (1, TIMESTAMP '2025-03-01 10:05'), (2, TIMESTAMP '2025-03-01 09:05')),
     tanda AS (  -- 1 = awal sesi baru (jeda lebih dari 30 menit, atau akses pertama)
       SELECT *, CASE WHEN waktu - LAG(waktu) OVER (PARTITION BY nasabah ORDER BY waktu) <= INTERVAL '30 minutes'
                      THEN 0 ELSE 1 END AS awal
       FROM akses),
     bernomor AS (
       SELECT *, SUM(awal) OVER (PARTITION BY nasabah ORDER BY waktu ROWS UNBOUNDED PRECEDING) AS sesi FROM tanda)
SELECT nasabah, sesi, MIN(waktu) AS mulai, MAX(waktu) AS selesai, COUNT(*) AS akses
FROM   bernomor
GROUP  BY nasabah, sesi
ORDER  BY nasabah, sesi;
