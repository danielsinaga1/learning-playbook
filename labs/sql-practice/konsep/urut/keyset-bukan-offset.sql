-- OFFSET 3 berarti lewati 3 baris
SELECT id FROM pesanan ORDER BY id LIMIT 2 OFFSET 3;

-- id > 3 berarti NILAI id di atas 3: di tabel ini semua baris lolos
SELECT id FROM pesanan WHERE id > 3 ORDER BY id LIMIT 2;

-- Keyset memakai id terakhir yang sudah tampil (103)
SELECT id FROM pesanan WHERE id > 103 ORDER BY id LIMIT 2;
