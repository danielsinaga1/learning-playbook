CREATE TABLE karyawan (id INT, nama TEXT);
INSERT INTO karyawan VALUES (1, 'Amit'), (2, 'AMIT'), (3, 'amit');

-- Tidak peka huruf besar/kecil
SELECT id FROM karyawan WHERE UPPER(nama) = 'AMIT' ORDER BY id;

-- "Versi cepat" di buku: hasilnya berbeda
SELECT id FROM karyawan WHERE nama = 'Amit' ORDER BY id;
