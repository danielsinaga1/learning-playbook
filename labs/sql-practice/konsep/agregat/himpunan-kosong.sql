-- Tidak ada produk di atas 1 juta: COUNT = 0, agregat lain NULL
SELECT COUNT(*) AS "COUNT(*)", SUM(stok) AS "SUM", AVG(harga) AS "AVG", MAX(harga) AS "MAX",
       COALESCE(SUM(stok), 0) AS "SUM aman"
FROM   produk WHERE harga > 1000000;

-- Dengan GROUP BY tidak ada grup sama sekali, jadi 0 baris
SELECT kategori_id, COUNT(*) AS jumlah
FROM   produk WHERE harga > 1000000 GROUP BY kategori_id;
