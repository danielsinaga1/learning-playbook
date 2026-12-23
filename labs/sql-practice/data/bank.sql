-- Dataset Practice 20 (fiktif): buku besar rekening, file rekonsiliasi switching, kurs, dan pinjaman.
CREATE TABLE nasabah (
  cif        INT PRIMARY KEY,
  nama       TEXT NOT NULL,
  segmen     TEXT NOT NULL CHECK (segmen IN ('retail', 'prioritas')),
  bergabung  DATE NOT NULL
);
CREATE TABLE rekening (
  no_rek  TEXT PRIMARY KEY,
  cif     INT  NOT NULL REFERENCES nasabah (cif),
  dibuka  DATE NOT NULL,
  saldo   NUMERIC(14, 2) NOT NULL CHECK (saldo >= 0)     -- saldo hari ini; harus sama dengan jumlah mutasinya
);
CREATE TABLE mutasi (
  id       INT PRIMARY KEY,
  no_rek   TEXT NOT NULL REFERENCES rekening (no_rek),
  waktu    TIMESTAMP NOT NULL,
  arah     TEXT NOT NULL CHECK (arah IN ('K', 'D')),      -- K = kredit (uang masuk), D = debit (uang keluar)
  nominal  NUMERIC(14, 2) NOT NULL CHECK (nominal > 0),
  ref      TEXT NOT NULL,
  kanal    TEXT NOT NULL CHECK (kanal IN ('TELLER', 'MOBILE', 'SISTEM'))
);
CREATE TABLE file_switching (                             -- file harian dari jaringan pembayaran, dimuat apa adanya
  baris    INT PRIMARY KEY,
  ref      TEXT NOT NULL,
  nominal  NUMERIC(14, 2) NOT NULL
);
CREATE TABLE kurs (
  mata_uang     CHAR(3) NOT NULL,
  berlaku_mulai DATE NOT NULL,
  ke_idr        NUMERIC(14, 2) NOT NULL,
  PRIMARY KEY (mata_uang, berlaku_mulai)
);
CREATE TABLE transaksi_valas (
  id INT PRIMARY KEY, no_rek TEXT NOT NULL REFERENCES rekening (no_rek),
  tanggal DATE NOT NULL, mata_uang CHAR(3) NOT NULL, jumlah NUMERIC(14, 2) NOT NULL
);
CREATE TABLE pinjaman (
  id INT PRIMARY KEY, cif INT NOT NULL REFERENCES nasabah (cif), pokok NUMERIC(14, 2) NOT NULL,
  bunga_tahunan NUMERIC(6, 4) NOT NULL, tenor_bulan INT NOT NULL, cair DATE NOT NULL
);

INSERT INTO nasabah VALUES
  (1, 'Andi',  'retail',    '2026-01-10'), (2, 'Budi',  'retail',    '2026-01-20'),
  (3, 'Citra', 'prioritas', '2026-02-05'), (4, 'Dewi',  'retail',    '2026-02-18'),
  (5, 'Eka',   'prioritas', '2026-03-03'), (6, 'Farid', 'retail',    '2026-03-15');

INSERT INTO rekening VALUES
  ('R-001', 1, '2026-01-10', 4512500), ('R-002', 2, '2026-01-20', 2700000),
  ('R-003', 3, '2026-02-05', 32000000), ('R-004', 4, '2026-02-18', 960000),
  ('R-005', 5, '2026-03-03', 9000000), ('R-006', 6, '2026-03-15', 0);

INSERT INTO mutasi VALUES
  ( 1, 'R-001', '2026-01-10 09:00', 'K',  5000000, 'SET-01', 'TELLER'),
  ( 2, 'R-002', '2026-01-20 10:30', 'K',  3000000, 'SET-02', 'TELLER'),
  ( 3, 'R-003', '2026-02-05 13:00', 'K', 50000000, 'SET-03', 'TELLER'),
  ( 4, 'R-001', '2026-02-14 10:00', 'D',  1000000, 'TRF-01', 'MOBILE'),
  ( 5, 'R-004', '2026-02-18 11:15', 'K',  1000000, 'SET-04', 'TELLER'),
  ( 6, 'R-004', '2026-02-28 23:59', 'D',    10000, 'ADM-01', 'SISTEM'),
  ( 7, 'R-001', '2026-03-02 08:15', 'K',  2500000, 'TRF-02', 'MOBILE'),
  ( 8, 'R-005', '2026-03-03 09:40', 'K', 10000000, 'SET-05', 'TELLER'),
  ( 9, 'R-002', '2026-03-05 16:20', 'D',   500000, 'TRF-03', 'MOBILE'),
  (10, 'R-001', '2026-03-10 19:20', 'D',   750000, 'QR-01',  'MOBILE'),
  (11, 'R-001', '2026-03-10 19:20', 'D',   250000, 'QR-02',  'MOBILE'),
  (12, 'R-003', '2026-03-12 01:02', 'D',  4900000, 'TRF-04', 'MOBILE'),
  (13, 'R-003', '2026-03-12 01:05', 'D',  4900000, 'TRF-05', 'MOBILE'),
  (14, 'R-003', '2026-03-12 01:09', 'D',  4900000, 'TRF-06', 'MOBILE'),
  (15, 'R-003', '2026-03-12 01:30', 'D',  2900000, 'TRF-07', 'MOBILE'),
  (16, 'R-001', '2026-03-31 23:59', 'K',    12500, 'BNG-01', 'SISTEM'),
  (17, 'R-004', '2026-03-31 23:59', 'D',    10000, 'ADM-02', 'SISTEM'),
  (18, 'R-005', '2026-04-08 14:00', 'D',  1000000, 'TRF-08', 'MOBILE'),
  (19, 'R-001', '2026-04-15 12:00', 'D',  1000000, 'TRF-09', 'MOBILE'),
  (20, 'R-004', '2026-04-30 23:59', 'D',    10000, 'ADM-03', 'SISTEM'),
  (21, 'R-004', '2026-05-31 23:59', 'D',    10000, 'ADM-04', 'SISTEM'),
  (22, 'R-002', '2026-06-10 10:00', 'K',   200000, 'TRF-10', 'MOBILE'),
  (23, 'R-003', '2026-06-20 15:30', 'D',   400000, 'TRF-11', 'MOBILE');

INSERT INTO file_switching VALUES                          -- transaksi MOBILE 10-12 Maret 2026 menurut switching
  (1, 'QR-01',  750000), (2, 'QR-02', 255000), (3, 'TRF-04', 4900000),
  (4, 'TRF-05', 4900000), (5, 'TRF-05', 4900000), (6, 'TRF-07', 2900000), (7, 'TRF-99', 100000);

INSERT INTO kurs VALUES
  ('USD', '2026-01-01', 16000), ('USD', '2026-03-01', 16250), ('USD', '2026-03-16', 16400),
  ('SGD', '2026-03-10', 12100);
INSERT INTO transaksi_valas VALUES
  (1, 'R-003', '2026-02-27', 'USD', 100), (2, 'R-003', '2026-03-15', 'USD', 200),
  (3, 'R-005', '2026-03-16', 'USD',  50), (4, 'R-005', '2026-03-05', 'SGD', 300);
INSERT INTO pinjaman VALUES (1, 2, 12000000, 0.12, 6, '2026-01-31');
