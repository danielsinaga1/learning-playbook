-- HAVING tanpa GROUP BY: seluruh tabel dianggap satu grup
SELECT SUM(stok) AS total_stok FROM produk HAVING SUM(stok) > 400;

-- Syarat baris di WHERE: Sendok Kayu (stok 0) tidak ikut dirata-rata
SELECT kategori_id, COUNT(*) AS jumlah, ROUND(AVG(harga)) AS rata
FROM   produk WHERE stok > 0
GROUP  BY kategori_id HAVING AVG(harga) > 80000 ORDER BY kategori_id;

-- Tanpa WHERE: rata-rata kategori 3 turun, sehingga grupnya hilang
SELECT kategori_id, COUNT(*) AS jumlah, ROUND(AVG(harga)) AS rata
FROM   produk
GROUP  BY kategori_id HAVING AVG(harga) > 80000 ORDER BY kategori_id;
