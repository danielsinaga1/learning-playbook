-- SALAH: dua tabel anak digabung sekaligus, sehingga barisnya saling mengalikan
WITH pembayaran(pesanan_id, jumlah) AS (VALUES (101, 224000), (103, 200000), (103, 200000))
SELECT ps.id, COUNT(*) AS baris,
       SUM(d.qty * d.harga_satuan) AS total_barang,
       SUM(b.jumlah)               AS total_bayar
FROM   pesanan ps
JOIN   detail_pesanan d ON d.pesanan_id = ps.id
JOIN   pembayaran b     ON b.pesanan_id = ps.id
GROUP  BY ps.id
ORDER  BY ps.id;

-- BENAR: ringkas setiap tabel anak menjadi satu baris per pesanan, baru digabung
WITH pembayaran(pesanan_id, jumlah) AS (VALUES (101, 224000), (103, 200000), (103, 200000)),
     barang AS (SELECT pesanan_id, SUM(qty * harga_satuan) AS total FROM detail_pesanan GROUP BY pesanan_id),
     bayar  AS (SELECT pesanan_id, SUM(jumlah) AS total FROM pembayaran GROUP BY pesanan_id)
SELECT ps.id, br.total AS total_barang, by.total AS total_bayar, br.total - by.total AS sisa
FROM   pesanan ps
JOIN   barang br ON br.pesanan_id = ps.id
JOIN   bayar by  ON by.pesanan_id = ps.id
ORDER  BY ps.id;
