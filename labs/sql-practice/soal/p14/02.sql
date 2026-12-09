-- Antrean kerja: setiap worker mengambil tugas yang belum dikunci worker lain
CREATE TABLE antrean_payout (id int PRIMARY KEY, status text NOT NULL DEFAULT 'baru');
INSERT INTO antrean_payout SELECT g, 'baru' FROM generate_series(1, 10) g;

SELECT id FROM antrean_payout
WHERE status = 'baru'
ORDER BY id
LIMIT 3
FOR UPDATE SKIP LOCKED;

-- Hindari satu "baris panas" (saldo yang di-update ribuan kali per detik): catat mutasi, jumlahkan saat dibaca
CREATE TABLE mutasi_saldo (akun int NOT NULL, jumlah numeric(14, 2) NOT NULL);
INSERT INTO mutasi_saldo VALUES (1, 100), (1, -40), (1, 15);
SELECT akun, SUM(jumlah) AS saldo FROM mutasi_saldo GROUP BY akun;
