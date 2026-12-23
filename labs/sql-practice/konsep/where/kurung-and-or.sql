-- Tanpa kurung: AND lebih dulu, sehingga SEMUA produk kategori 1 ikut
SELECT nama, kategori_id, harga, stok
FROM   produk
WHERE  kategori_id = 1 OR kategori_id = 3 AND harga >= 50000 AND stok > 10
ORDER  BY id;

-- Dengan kurung: ketiga syarat berlaku untuk kedua kategori
SELECT nama, kategori_id, harga, stok
FROM   produk
WHERE  (kategori_id = 1 OR kategori_id = 3) AND harga >= 50000 AND stok > 10
ORDER  BY id;
