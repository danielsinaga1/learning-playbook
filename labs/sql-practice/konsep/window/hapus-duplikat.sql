CREATE TABLE impor (email TEXT, nama TEXT, diterima DATE);   -- hasil impor, tanpa primary key
INSERT INTO impor VALUES
  ('andi@mail.com', 'Andi', '2025-01-01'), ('andi@mail.com', 'Andi P.', '2025-02-01'),
  ('budi@mail.com', 'Budi', '2025-01-05'), ('andi@mail.com', 'Andi', '2025-01-01');

-- Sisakan baris terbaru per email; ctid adalah alamat fisik baris di PostgreSQL
DELETE FROM impor
WHERE  ctid IN (SELECT ctid
                FROM  (SELECT ctid, ROW_NUMBER() OVER (PARTITION BY email ORDER BY diterima DESC) AS rn FROM impor) t
                WHERE  rn > 1)
RETURNING email, nama, diterima;

-- Sisa tabel
SELECT * FROM impor ORDER BY email;
