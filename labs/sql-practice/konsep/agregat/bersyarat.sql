-- COUNT menghitung semua yang bukan NULL, termasuk angka 0
SELECT COUNT(*) FILTER (WHERE status = 'selesai')              AS "FILTER",
       COUNT(CASE WHEN status = 'selesai' THEN 1 END)          AS "COUNT CASE",
       SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END)     AS "SUM CASE",
       COUNT(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END)   AS "salah: COUNT + ELSE 0"
FROM   pesanan;

-- AVG bersyarat: ELSE 0 ikut menjadi pembagi
SELECT ROUND(AVG(harga) FILTER (WHERE kategori_id = 1), 2)              AS benar,
       ROUND(AVG(CASE WHEN kategori_id = 1 THEN harga ELSE 0 END), 2)   AS salah
FROM   produk;
