-- Tabel ringkasan harian: dasbor membaca ini, bukan menghitung ulang 200 ribu pesanan
CREATE TABLE ringkasan_harian (
  tanggal date PRIMARY KEY,
  total   numeric(14, 2) NOT NULL,
  pesanan int NOT NULL
);
INSERT INTO ringkasan_harian
SELECT order_date, SUM(amount), COUNT(*) FROM orders_besar GROUP BY order_date;

-- Pesanan baru cukup memperbarui satu baris ringkasan (upsert)
INSERT INTO ringkasan_harian (tanggal, total, pesanan)
VALUES (DATE '2024-12-31', 250.00, 1)
ON CONFLICT (tanggal) DO UPDATE
SET total   = ringkasan_harian.total   + EXCLUDED.total,
    pesanan = ringkasan_harian.pesanan + EXCLUDED.pesanan
RETURNING tanggal, total, pesanan;
