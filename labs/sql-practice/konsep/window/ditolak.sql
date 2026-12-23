-- Window function dihitung setelah WHERE
SELECT nama FROM produk WHERE ROW_NUMBER() OVER (ORDER BY harga DESC) <= 2;

-- COUNT(DISTINCT ...) tidak didukung sebagai window function
SELECT nama, kota, COUNT(DISTINCT kota) OVER () AS jumlah_kota FROM pelanggan;

-- Penggantinya: nilai DENSE_RANK terbesar sama dengan jumlah nilai berbeda
SELECT nama, kota, MAX(urutan) OVER () AS jumlah_kota
FROM  (SELECT nama, kota, DENSE_RANK() OVER (ORDER BY kota) AS urutan FROM pelanggan) t
ORDER  BY nama LIMIT 3;
