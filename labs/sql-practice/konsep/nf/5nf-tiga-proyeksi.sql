-- Aturan bisnis: bila cabang bekerja sama dengan mitra, mitra itu punya produk X, dan cabang menjual produk X,
-- maka cabang PASTI menjual produk X dari mitra tersebut.
CREATE TABLE jual (cabang TEXT, mitra TEXT, produk TEXT, PRIMARY KEY (cabang, mitra, produk));
INSERT INTO jual VALUES
  ('JKT', 'Aman', 'Jiwa'), ('JKT', 'Aman', 'Mobil'), ('JKT', 'Bina', 'Jiwa'), ('BDG', 'Aman', 'Jiwa');

CREATE TABLE cabang_mitra  AS SELECT DISTINCT cabang, mitra  FROM jual;
CREATE TABLE mitra_produk  AS SELECT DISTINCT mitra, produk  FROM jual;
CREATE TABLE cabang_produk AS SELECT DISTINCT cabang, produk FROM jual;

-- Setiap pasangan dua proyeksi menghasilkan 1 baris palsu; tiga proyeksi kembali persis ke aslinya
WITH dua_a AS (SELECT cabang, mitra, produk FROM cabang_mitra JOIN mitra_produk USING (mitra)),
     dua_b AS (SELECT cabang, mitra, produk FROM cabang_mitra JOIN cabang_produk USING (cabang)),
     dua_c AS (SELECT cabang, mitra, produk FROM mitra_produk JOIN cabang_produk USING (produk)),
     tiga  AS (SELECT cabang, mitra, produk FROM dua_a JOIN cabang_produk USING (cabang, produk))
SELECT (SELECT COUNT(*) FROM jual)  AS asli,
       (SELECT COUNT(*) FROM dua_a) AS cm_mp,
       (SELECT COUNT(*) FROM dua_b) AS cm_cp,
       (SELECT COUNT(*) FROM dua_c) AS mp_cp,
       (SELECT COUNT(*) FROM tiga)  AS tiga_proyeksi,
       (SELECT COUNT(*) FROM (TABLE tiga EXCEPT TABLE jual) x) AS baris_palsu;
