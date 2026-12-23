CREATE TABLE karyawan (id INT PRIMARY KEY, nama TEXT NOT NULL, atasan_id INT);
-- Data salah: Rina melapor ke Vera, padahal Vera bawahan tidak langsung Rina
INSERT INTO karyawan VALUES (1, 'Rina', 5), (2, 'Sandi', 1), (4, 'Umi', 2), (5, 'Vera', 4);

-- Tanpa CYCLE query ini tidak pernah selesai
WITH RECURSIVE atasan AS (
    SELECT id, nama, atasan_id FROM karyawan WHERE id = 4
    UNION ALL
    SELECT k.id, k.nama, k.atasan_id
    FROM   karyawan k JOIN atasan a ON k.id = a.atasan_id
) CYCLE id SET berputar USING jalur
SELECT id, nama, berputar, jalur FROM atasan;
