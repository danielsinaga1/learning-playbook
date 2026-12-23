-- LIST: kelompok nilai yang jelas
CREATE TABLE transaksi_kanal (id INT, kanal TEXT NOT NULL) PARTITION BY LIST (kanal);
CREATE TABLE tk_digital PARTITION OF transaksi_kanal FOR VALUES IN ('mobile', 'web');
CREATE TABLE tk_fisik   PARTITION OF transaksi_kanal FOR VALUES IN ('teller', 'atm');

-- HASH: bagi rata tanpa makna bisnis
CREATE TABLE rekening (id INT NOT NULL, saldo NUMERIC NOT NULL) PARTITION BY HASH (id);
CREATE TABLE rekening_0 PARTITION OF rekening FOR VALUES WITH (MODULUS 4, REMAINDER 0);
CREATE TABLE rekening_1 PARTITION OF rekening FOR VALUES WITH (MODULUS 4, REMAINDER 1);
CREATE TABLE rekening_2 PARTITION OF rekening FOR VALUES WITH (MODULUS 4, REMAINDER 2);
CREATE TABLE rekening_3 PARTITION OF rekening FOR VALUES WITH (MODULUS 4, REMAINDER 3);
INSERT INTO rekening SELECT i, 0 FROM generate_series(1, 10000) i;

-- 10.000 rekening tersebar hampir rata
SELECT tableoid::regclass AS partisi, COUNT(*) AS baris FROM rekening GROUP BY 1 ORDER BY 1;

-- Kesetaraan pada kunci hash: satu partisi
EXPLAIN (COSTS OFF) SELECT saldo FROM rekening WHERE id = 42;

-- Rentang pada kunci hash: semua partisi
EXPLAIN (COSTS OFF) SELECT saldo FROM rekening WHERE id BETWEEN 40 AND 42;
