-- Halaman 3 dengan 5 baris per halaman: OFFSET (3 - 1) * 5 = 10, yaitu baris 11 sampai 15
SELECT MIN(n) AS dari, MAX(n) AS sampai, COUNT(*) AS jumlah
FROM  (SELECT n FROM generate_series(1, 23) AS n ORDER BY n LIMIT 5 OFFSET 10) AS halaman;

-- Halaman terakhir boleh kurang dari 5 baris
SELECT CEIL(23 / 5.0) AS jumlah_halaman, MIN(n) AS dari, MAX(n) AS sampai
FROM  (SELECT n FROM generate_series(1, 23) AS n ORDER BY n LIMIT 5 OFFSET 20) AS halaman;
