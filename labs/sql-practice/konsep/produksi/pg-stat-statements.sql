CREATE EXTENSION pg_stat_statements;
SET pg_stat_statements.track = 'all';                 -- hitung juga query di dalam blok DO di bawah
CREATE TABLE nasabah  (cif INT PRIMARY KEY, nama TEXT);
CREATE TABLE rekening (id INT PRIMARY KEY, cif INT, saldo NUMERIC);
INSERT INTO nasabah  SELECT i, 'Nasabah ' || i FROM generate_series(1, 100) i;
INSERT INTO rekening SELECT i, i, 1000 FROM generate_series(1, 100) i;

-- Mulai menghitung dari nol
SELECT pg_stat_statements_reset() IS NOT NULL AS direset;

-- Pola N+1: satu query daftar, lalu satu query nama untuk setiap baris
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT cif FROM rekening WHERE id <= 50 LOOP
    PERFORM nama FROM nasabah WHERE cif = r.cif;
  END LOOP;
END $$;

-- Jejak khas N+1: satu query mengembalikan 50 baris, lalu query lain dipanggil 50 kali
SELECT calls, rows, query
FROM pg_stat_statements
WHERE query NOT LIKE '%pg_stat%' AND query NOT LIKE 'DO%'
ORDER BY calls DESC;
