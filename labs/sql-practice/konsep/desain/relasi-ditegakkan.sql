-- 1-1: foreign key yang juga UNIQUE
CREATE TABLE nasabah (cif INT PRIMARY KEY, nama TEXT NOT NULL);
CREATE TABLE profil_risiko (
  cif INT PRIMARY KEY REFERENCES nasabah (cif),   -- PK sekaligus FK: paling banyak satu profil
  skor INT NOT NULL CHECK (skor BETWEEN 1 AND 100)
);
-- N-N: tabel penghubung dengan kunci gabungan
CREATE TABLE rekening (no_rekening TEXT PRIMARY KEY);
CREATE TABLE pemilik_rekening (
  cif INT REFERENCES nasabah (cif),
  no_rekening TEXT REFERENCES rekening (no_rekening),
  peran TEXT NOT NULL CHECK (peran IN ('utama', 'bersama')),
  PRIMARY KEY (cif, no_rekening)
);
CREATE UNIQUE INDEX satu_pemilik_utama ON pemilik_rekening (no_rekening) WHERE peran = 'utama';

INSERT INTO nasabah VALUES (1, 'Andi'), (2, 'Budi');
INSERT INTO rekening VALUES ('R-01');
INSERT INTO profil_risiko VALUES (1, 70);
INSERT INTO pemilik_rekening VALUES (1, 'R-01', 'utama'), (2, 'R-01', 'bersama');

-- Profil kedua untuk nasabah yang sama ditolak
INSERT INTO profil_risiko VALUES (1, 80);
-- Rekening yang tidak terdaftar ditolak
INSERT INTO pemilik_rekening VALUES (2, 'R-99', 'bersama');
-- Pemilik utama kedua ditolak oleh unique index parsial
UPDATE pemilik_rekening SET peran = 'utama' WHERE cif = 2;
