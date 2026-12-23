-- Harga kategori 2 adalah 18000 dan 95000
SELECT nama, harga,
       harga > ANY (SELECT harga FROM produk WHERE kategori_id = 2) AS "> ANY",
       harga > ALL (SELECT harga FROM produk WHERE kategori_id = 2) AS "> ALL"
FROM   produk WHERE kategori_id = 3 ORDER BY harga;

-- Subquery kosong: ALL bernilai TRUE, ANY bernilai FALSE
SELECT 1 > ALL (SELECT harga FROM produk WHERE kategori_id = 99) AS "ALL kosong",
       1 > ANY (SELECT harga FROM produk WHERE kategori_id = 99) AS "ANY kosong";
