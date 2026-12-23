WITH jendela AS (
  SELECT no_rek, waktu, ref, nominal,
         COUNT(*)     OVER w AS jumlah_10_menit,
         SUM(nominal) OVER w AS total_10_menit
  FROM mutasi
  WHERE arah = 'D' AND kanal = 'MOBILE'
  WINDOW w AS (PARTITION BY no_rek ORDER BY waktu
               RANGE BETWEEN INTERVAL '10 minutes' PRECEDING AND CURRENT ROW)
)
SELECT no_rek, TO_CHAR(waktu, 'DD Mon HH24:MI') AS waktu, ref, jumlah_10_menit, total_10_menit
FROM jendela
WHERE jumlah_10_menit >= 3
ORDER BY no_rek, waktu;
