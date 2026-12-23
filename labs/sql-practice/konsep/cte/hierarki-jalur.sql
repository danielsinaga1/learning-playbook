CREATE TABLE karyawan (id INT PRIMARY KEY, nama TEXT NOT NULL, atasan_id INT REFERENCES karyawan(id));
INSERT INTO karyawan VALUES (1, 'Rina', NULL), (2, 'Sandi', 1), (3, 'Tono', 1), (4, 'Umi', 2), (5, 'Vera', 4);

-- Kolom jalur membuat bawahan tampil tepat di bawah atasannya
WITH RECURSIVE hierarki AS (
    SELECT id, nama, 1 AS level, nama AS jalur
    FROM   karyawan WHERE atasan_id IS NULL
    UNION ALL
    SELECT k.id, k.nama, h.level + 1, h.jalur || ' > ' || k.nama
    FROM   karyawan k JOIN hierarki h ON k.atasan_id = h.id
)
SELECT REPEAT('— ', level - 1) || nama AS struktur, level, jalur
FROM   hierarki
ORDER  BY jalur;

-- Jumlah seluruh bawahan (langsung dan tidak langsung) tiap orang
WITH RECURSIVE bawahan AS (
    SELECT id AS atasan, id AS anggota FROM karyawan
    UNION ALL
    SELECT b.atasan, k.id FROM bawahan b JOIN karyawan k ON k.atasan_id = b.anggota
)
SELECT k.nama, COUNT(*) - 1 AS jumlah_bawahan
FROM   bawahan b JOIN karyawan k ON k.id = b.atasan
GROUP  BY k.id, k.nama
ORDER  BY jumlah_bawahan DESC, k.nama;
