-- Saldo rata-rata harian Maret 2026 (dasar bunga tabungan): setiap hari dihitung, juga hari tanpa mutasi
WITH hari AS (
  SELECT d::date AS tanggal
  FROM generate_series(DATE '2026-03-01', DATE '2026-03-31', INTERVAL '1 day') d
), harian AS (
  SELECT r.no_rek, h.tanggal,
         COALESCE(SUM(CASE m.arah WHEN 'K' THEN m.nominal WHEN 'D' THEN -m.nominal END), 0) AS saldo_akhir_hari
  FROM rekening r
  CROSS JOIN hari h
  LEFT JOIN mutasi m ON m.no_rek = r.no_rek AND m.waktu < h.tanggal + 1    -- semua mutasi sampai akhir hari itu
  GROUP BY r.no_rek, h.tanggal
)
SELECT no_rek, COUNT(*) AS hari, ROUND(AVG(saldo_akhir_hari), 2) AS saldo_rata_rata,
       ROUND(AVG(saldo_akhir_hari) * 0.02 * COUNT(*) / 365, 0) AS bunga_2_persen
FROM harian
GROUP BY no_rek
ORDER BY no_rek;
