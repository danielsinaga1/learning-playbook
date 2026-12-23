CREATE MATERIALIZED VIEW mv_penjualan_bulanan AS
SELECT DATE_TRUNC('month', ps.tanggal)::date AS bulan, SUM(d.qty * d.harga_satuan) AS total
FROM   pesanan ps JOIN detail_pesanan d ON d.pesanan_id = ps.id
WHERE  ps.status = 'selesai' GROUP BY 1;

-- Tanpa unique index, CONCURRENTLY ditolak
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_penjualan_bulanan;

CREATE UNIQUE INDEX uq_mv_bulan ON mv_penjualan_bulanan (bulan);
UPDATE pesanan SET status = 'selesai' WHERE id = 104;

-- Data baru belum terlihat: isinya masih hasil refresh terakhir
SELECT bulan, total FROM mv_penjualan_bulanan ORDER BY bulan;

REFRESH MATERIALIZED VIEW CONCURRENTLY mv_penjualan_bulanan;

-- Setelah refresh, bulan Mei muncul
SELECT bulan, total FROM mv_penjualan_bulanan ORDER BY bulan;
