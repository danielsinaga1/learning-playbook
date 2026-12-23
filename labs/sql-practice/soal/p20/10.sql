WITH bulanan AS (
  SELECT DATE_TRUNC('month', m.waktu)::date AS bulan, n.segmen,
         COUNT(*) AS transaksi, SUM(m.nominal) AS volume
  FROM mutasi m
  JOIN rekening r USING (no_rek)
  JOIN nasabah  n USING (cif)
  WHERE m.kanal <> 'SISTEM' AND m.waktu < DATE '2026-05-01'
  GROUP BY 1, 2
), laporan AS (
  SELECT bulan, segmen, SUM(transaksi) AS transaksi, SUM(volume) AS volume, GROUPING(segmen) AS subtotal
  FROM bulanan
  GROUP BY GROUPING SETS ((bulan, segmen), (bulan))          -- rincian + subtotal per bulan
)
SELECT TO_CHAR(bulan, 'YYYY-MM') AS bulan,
       CASE subtotal WHEN 1 THEN 'SEMUA SEGMEN' ELSE segmen END AS segmen,
       transaksi, volume,
       ROUND(100 * volume / SUM(volume) FILTER (WHERE subtotal = 0) OVER (PARTITION BY bulan), 1) AS persen_bulan,
       ROUND(100 * (volume - LAG(volume) OVER w) / NULLIF(LAG(volume) OVER w, 0), 1) AS mom_persen
FROM laporan
WINDOW w AS (PARTITION BY subtotal, segmen ORDER BY bulan)
ORDER BY bulan, subtotal, segmen;
