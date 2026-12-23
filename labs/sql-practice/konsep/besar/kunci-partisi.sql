-- Primary key di tabel partisi wajib memuat kunci partisi
CREATE TABLE mutasi (
  id BIGINT PRIMARY KEY, tanggal DATE NOT NULL, nominal NUMERIC(14, 2) NOT NULL
) PARTITION BY RANGE (tanggal);

CREATE TABLE mutasi (
  id BIGINT, tanggal DATE NOT NULL, nominal NUMERIC(14, 2) NOT NULL,
  PRIMARY KEY (id, tanggal)
) PARTITION BY RANGE (tanggal);
CREATE TABLE mutasi_2026_h1 PARTITION OF mutasi FOR VALUES FROM ('2026-01-01') TO ('2026-07-01');
CREATE TABLE mutasi_2026_h2 PARTITION OF mutasi FOR VALUES FROM ('2026-07-01') TO ('2027-01-01');

-- Batas atas tidak ikut: 1 Juli masuk partisi kedua
INSERT INTO mutasi VALUES (1, DATE '2026-06-30', 100), (2, DATE '2026-07-01', 200)
RETURNING id, tanggal, tableoid::regclass AS partisi;

-- Belum ada partisi untuk 2027
INSERT INTO mutasi VALUES (3, DATE '2027-01-01', 300);

CREATE TABLE mutasi_lain PARTITION OF mutasi DEFAULT;

-- Partisi DEFAULT menampungnya
INSERT INTO mutasi VALUES (3, DATE '2027-01-01', 300)
RETURNING id, tanggal, tableoid::regclass AS partisi;

-- Tetapi sekarang partisi 2027 tidak bisa dibuat sebelum baris itu dipindahkan
CREATE TABLE mutasi_2027_h1 PARTITION OF mutasi FOR VALUES FROM ('2027-01-01') TO ('2027-07-01');
