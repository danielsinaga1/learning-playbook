-- DISTINCT menganggap semua NULL sama, jadi dua NULL menjadi satu baris
SELECT DISTINCT kode
FROM   (VALUES ('A'), (NULL), ('A'), (NULL)) AS t(kode)
ORDER  BY kode;

-- COUNT(DISTINCT kode) mengabaikan NULL: hasilnya 1, bukan 2
SELECT COUNT(DISTINCT kode) AS nilai_berbeda,
       COUNT(*)             AS semua_baris
FROM   (VALUES ('A'), (NULL), ('A'), (NULL)) AS t(kode);
