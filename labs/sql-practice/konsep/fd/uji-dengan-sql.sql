CREATE TABLE impor_nasabah (no_rekening TEXT, cif TEXT, nama TEXT, hp TEXT, kode_cabang TEXT, kota TEXT);
INSERT INTO impor_nasabah VALUES
  ('R-01', 'C1', 'Andi', '0811', 'JKT', 'Jakarta'),
  ('R-02', 'C1', 'Andi', '0899', 'JKT', 'Jakarta'),
  ('R-03', 'C2', 'Budi', '0822', 'BDG', 'Bandung'),
  ('R-04', 'C3', 'Cici', NULL,   'BDG', 'bandung'),
  ('R-05', 'C3', 'Cici', '0833', 'JKT', 'Jakarta');

-- Uji X -> Y: kelompokkan menurut X, cari kelompok dengan lebih dari satu Y
SELECT cif, COUNT(DISTINCT nama) AS nama, COUNT(DISTINCT hp) AS hp, COUNT(DISTINCT ROW(hp)) AS hp_dengan_null
FROM impor_nasabah
GROUP BY cif
ORDER BY cif;

-- Uji kode_cabang -> kota: beda huruf besar/kecil pun melanggar
SELECT kode_cabang, ARRAY_AGG(DISTINCT kota ORDER BY kota) AS kota
FROM impor_nasabah
GROUP BY kode_cabang
HAVING COUNT(DISTINCT kota) > 1;

-- Uji kunci: jumlah baris harus sama dengan jumlah kombinasi berbeda
SELECT COUNT(*) AS baris,
       COUNT(DISTINCT no_rekening)      AS no_rekening,
       COUNT(DISTINCT (cif, hp))        AS cif_hp,
       COUNT(DISTINCT (cif, kode_cabang)) AS cif_cabang
FROM impor_nasabah;
