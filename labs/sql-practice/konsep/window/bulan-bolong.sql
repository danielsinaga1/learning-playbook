-- LAG membandingkan Juli dengan April, karena Mei dan Juni tidak punya baris
WITH per_bulan AS (
       SELECT DATE_TRUNC('month', ps.tanggal)::date AS bulan, SUM(d.qty * d.harga_satuan) AS total
       FROM   pesanan ps JOIN detail_pesanan d ON d.pesanan_id = ps.id
       WHERE  ps.status = 'selesai' GROUP BY 1)
SELECT bulan, total, LAG(total) OVER (ORDER BY bulan) AS baris_sebelumnya
FROM   per_bulan ORDER BY bulan;

-- Buat kalender lengkap dulu, baru LAG berarti "bulan sebelumnya"
WITH per_bulan AS (
       SELECT DATE_TRUNC('month', ps.tanggal)::date AS bulan, SUM(d.qty * d.harga_satuan) AS total
       FROM   pesanan ps JOIN detail_pesanan d ON d.pesanan_id = ps.id
       WHERE  ps.status = 'selesai' GROUP BY 1),
     kalender AS (
       SELECT g::date AS bulan
       FROM   generate_series(DATE '2025-03-01', DATE '2025-07-01', INTERVAL '1 month') g)
SELECT k.bulan, COALESCE(p.total, 0) AS total,
       LAG(COALESCE(p.total, 0)) OVER (ORDER BY k.bulan) AS bulan_sebelumnya
FROM   kalender k LEFT JOIN per_bulan p ON p.bulan = k.bulan
ORDER  BY k.bulan;
