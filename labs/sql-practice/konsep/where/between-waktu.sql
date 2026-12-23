CREATE TEMP TABLE transfer (id INT PRIMARY KEY, waktu TIMESTAMP NOT NULL);
INSERT INTO transfer VALUES
  (1, '2025-03-01 00:00:00'),
  (2, '2025-03-31 00:00:00'),
  (3, '2025-03-31 09:15:00'),
  (4, '2025-03-31 23:59:59.7'),
  (5, '2025-04-01 00:00:00');

-- '2025-03-31' dibaca sebagai pukul 00:00, jadi transfer 3 dan 4 hilang
SELECT id, waktu FROM transfer
WHERE  waktu BETWEEN '2025-03-01' AND '2025-03-31' ORDER BY id;

-- Menambal dengan 23:59:59 masih melewatkan transfer 4
SELECT id, waktu FROM transfer
WHERE  waktu BETWEEN '2025-03-01' AND '2025-03-31 23:59:59' ORDER BY id;

-- Rentang setengah terbuka: benar untuk DATE maupun TIMESTAMP
SELECT id, waktu FROM transfer
WHERE  waktu >= '2025-03-01' AND waktu < '2025-04-01' ORDER BY id;

-- Batas terbalik tidak galat, hanya kosong
SELECT COUNT(*) AS jumlah FROM transfer
WHERE  waktu BETWEEN '2025-03-31' AND '2025-03-01';
