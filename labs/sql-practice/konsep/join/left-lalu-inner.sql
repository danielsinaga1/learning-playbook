-- INNER JOIN terakhir membuang lagi pelanggan tanpa pesanan: 5 dari 6 yang tersisa
SELECT COUNT(DISTINCT pl.id) AS pelanggan_tampil
FROM   pelanggan pl
LEFT   JOIN pesanan ps       ON ps.pelanggan_id = pl.id
JOIN   detail_pesanan d      ON d.pesanan_id = ps.id;

-- LEFT JOIN sampai ujung rantai
SELECT COUNT(DISTINCT pl.id) AS pelanggan_tampil
FROM   pelanggan pl
LEFT   JOIN pesanan ps       ON ps.pelanggan_id = pl.id
LEFT   JOIN detail_pesanan d ON d.pesanan_id = ps.id;

-- Atau kelompokkan INNER JOIN di dalam kurung
SELECT COUNT(DISTINCT pl.id) AS pelanggan_tampil
FROM   pelanggan pl
LEFT   JOIN (pesanan ps JOIN detail_pesanan d ON d.pesanan_id = ps.id)
         ON ps.pelanggan_id = pl.id;
