-- 0 baris menjadi NULL, bukan galat
SELECT pl.nama,
       (SELECT ps.id FROM pesanan ps WHERE ps.pelanggan_id = pl.id AND ps.status = 'batal') AS pesanan_batal
FROM   pelanggan pl WHERE pl.id IN (3, 4) ORDER BY pl.id;

-- Lebih dari 1 baris: galat, dan baru muncul saat datanya sudah lebih dari satu
SELECT pl.nama,
       (SELECT ps.id FROM pesanan ps WHERE ps.pelanggan_id = pl.id) AS pesanan
FROM   pelanggan pl;
