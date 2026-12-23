CREATE TABLE rekening_gabung (
  no_rekening TEXT PRIMARY KEY,
  cif TEXT NOT NULL, nama TEXT NOT NULL, hp TEXT NOT NULL,
  kode_cabang TEXT NOT NULL, kota_cabang TEXT NOT NULL
);
INSERT INTO rekening_gabung VALUES
  ('R-01', 'C1', 'Andi', '0811', 'JKT', 'Jakarta'),
  ('R-02', 'C1', 'Andi', '0811', 'BDG', 'Bandung'),
  ('R-03', 'C2', 'Budi', '0822', 'JKT', 'Jakarta'),
  ('R-04', 'C3', 'Cici', '0833', 'SBY', 'Surabaya');

UPDATE rekening_gabung SET hp = '0899' WHERE no_rekening = 'R-01';   -- lewat layar rekening R-01

-- Anomali update: nasabah C1 sekarang punya dua nomor HP yang sama-sama "benar"
SELECT cif, nama, no_rekening, hp FROM rekening_gabung WHERE cif = 'C1' ORDER BY no_rekening;

-- Anomali insert: cabang baru tidak bisa dicatat sebelum ada rekening di sana
INSERT INTO rekening_gabung (kode_cabang, kota_cabang) VALUES ('MDN', 'Medan');

DELETE FROM rekening_gabung WHERE no_rekening = 'R-04';              -- nasabah menutup rekening

-- Anomali delete: cabang Surabaya ikut hilang dari database
SELECT DISTINCT kode_cabang, kota_cabang FROM rekening_gabung ORDER BY kode_cabang;
