-- Alias belum ada saat WHERE diproses
SELECT nama, harga * stok AS nilai FROM produk WHERE nilai > 3000000;

-- Agregat belum dihitung saat WHERE diproses
SELECT kategori_id FROM produk WHERE COUNT(*) > 2 GROUP BY kategori_id;

-- Alias sudah ada saat ORDER BY diproses
SELECT nama, harga * stok AS nilai FROM produk ORDER BY nilai DESC LIMIT 3;
