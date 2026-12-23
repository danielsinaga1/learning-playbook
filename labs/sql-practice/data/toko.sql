-- ===== STRUKTUR TABEL =====
CREATE TABLE kategori (
    id      INT PRIMARY KEY,
    nama    VARCHAR(50) NOT NULL
);

CREATE TABLE produk (
    id           INT PRIMARY KEY,
    nama         VARCHAR(100)   NOT NULL,
    kategori_id  INT            REFERENCES kategori(id),
    harga        DECIMAL(12,2)  NOT NULL,
    stok         INT            NOT NULL DEFAULT 0
);

CREATE TABLE pelanggan (
    id              INT PRIMARY KEY,
    nama            VARCHAR(100) NOT NULL,
    email           VARCHAR(100) UNIQUE,
    kota            VARCHAR(50),
    tanggal_daftar  DATE         NOT NULL
);

CREATE TABLE pesanan (
    id            INT PRIMARY KEY,
    pelanggan_id  INT         REFERENCES pelanggan(id),
    tanggal       DATE        NOT NULL,
    status        VARCHAR(20) NOT NULL     -- 'baru','dikirim','selesai','batal'
);

CREATE TABLE detail_pesanan (
    pesanan_id    INT           REFERENCES pesanan(id),
    produk_id     INT           REFERENCES produk(id),
    qty           INT           NOT NULL,
    harga_satuan  DECIMAL(12,2) NOT NULL,
    PRIMARY KEY (pesanan_id, produk_id)
);

-- ===== DATA CONTOH =====
INSERT INTO kategori (id, nama) VALUES
  (1, 'Minuman'), (2, 'Makanan'), (3, 'Peralatan');

INSERT INTO produk (id, nama, kategori_id, harga, stok) VALUES
  (1, 'Kopi Arabika 250g',  1, 85000,  40),
  (2, 'Teh Hijau 100g',     1, 45000,  75),
  (3, 'Cokelat Bubuk 500g', 1, 120000, 12),
  (4, 'Keripik Singkong',   2, 18000, 200),
  (5, 'Madu Hutan 500ml',   2, 95000,  30),
  (6, 'Gelas Keramik',      3, 55000,  60),
  (7, 'Teko Kaca 1L',       3, 150000,  8),
  (8, 'Sendok Kayu',        3, 12000,   0);

INSERT INTO pelanggan (id, nama, email, kota, tanggal_daftar) VALUES
  (1, 'Andi Pratama',   'andi@mail.com',   'Surabaya',   '2025-01-15'),
  (2, 'Budi Santoso',   'budi@mail.com',   'Jakarta',    '2025-02-03'),
  (3, 'Citra Dewi',     'citra@mail.com',  'Bandung',    '2025-02-20'),
  (4, 'Dian Kusuma',    'dian@mail.com',   'Surabaya',   '2025-04-11'),
  (5, 'Eka Wijaya',     'eka@mail.com',    'Yogyakarta', '2025-05-08'),
  (6, 'Fajar Nugroho',  NULL,              'Jakarta',    '2025-06-30');

INSERT INTO pesanan (id, pelanggan_id, tanggal, status) VALUES
  (101, 1, '2025-03-02', 'selesai'),
  (102, 2, '2025-03-05', 'selesai'),
  (103, 1, '2025-04-18', 'selesai'),
  (104, 3, '2025-05-21', 'dikirim'),
  (105, 4, '2025-06-02', 'batal'),
  (106, 1, '2025-06-25', 'baru'),
  (107, 5, '2025-07-09', 'selesai');

INSERT INTO detail_pesanan (pesanan_id, produk_id, qty, harga_satuan) VALUES
  (101, 1, 2,  85000), (101, 4, 3,  18000),
  (102, 2, 1,  45000),
  (103, 1, 1,  85000), (103, 6, 4,  55000), (103, 5, 1,  95000),
  (104, 7, 1, 150000), (104, 6, 2,  55000),
  (105, 3, 2, 120000),
  (106, 4, 10, 18000),
  (107, 5, 2,  95000), (107, 1, 1,  85000);
