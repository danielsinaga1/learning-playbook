-- PostgreSQL 19: IGNORE NULLS melanjutkan kurs terakhir yang diketahui
WITH kurs(tanggal, nilai) AS (VALUES
       (DATE '2025-06-02', 16300), (DATE '2025-06-03', NULL), (DATE '2025-06-04', NULL), (DATE '2025-06-05', 16250))
SELECT tanggal, nilai, LAST_VALUE(nilai) IGNORE NULLS OVER (ORDER BY tanggal) AS kurs_berlaku
FROM   kurs ORDER BY tanggal;

-- PostgreSQL 18 ke bawah: COUNT(nilai) menjadi nomor kelompok, lalu ambil nilainya
WITH kurs(tanggal, nilai) AS (VALUES
       (DATE '2025-06-02', 16300), (DATE '2025-06-03', NULL), (DATE '2025-06-04', NULL), (DATE '2025-06-05', 16250)),
     bernomor AS (SELECT *, COUNT(nilai) OVER (ORDER BY tanggal) AS kelompok FROM kurs)
SELECT tanggal, nilai, MAX(nilai) OVER (PARTITION BY kelompok) AS kurs_berlaku
FROM   bernomor ORDER BY tanggal;
