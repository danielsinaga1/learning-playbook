-- Skenario (dua sesi, tidak bisa dijalankan di PGlite yang hanya punya satu koneksi):
-- Sesi A: BEGIN; UPDATE akun SET saldo = saldo - 100 WHERE id = 1;
-- Sesi B: BEGIN; UPDATE akun SET saldo = saldo - 50  WHERE id = 2;
-- Sesi A: UPDATE akun SET saldo = saldo + 100 WHERE id = 2;   -- menunggu B
-- Sesi B: UPDATE akun SET saldo = saldo + 50  WHERE id = 1;   -- menunggu A: deadlock
-- PostgreSQL mendeteksinya setelah deadlock_timeout dan membatalkan satu transaksi (SQLSTATE 40P01).
SHOW deadlock_timeout;

-- Perbaikan: semua transaksi mengunci baris dalam urutan yang sama (id kecil dulu)
CREATE TABLE akun (id int PRIMARY KEY, saldo numeric(14, 2) NOT NULL);
INSERT INTO akun VALUES (1, 1000), (2, 1000);

SELECT id FROM akun WHERE id IN (2, 1) ORDER BY id FOR UPDATE;
UPDATE akun SET saldo = saldo - 100 WHERE id = 1;
UPDATE akun SET saldo = saldo + 100 WHERE id = 2;
SELECT id, saldo FROM akun ORDER BY id;
