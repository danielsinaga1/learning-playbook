-- GAGAL di PostgreSQL: DATE + INTERVAL menghasilkan TIMESTAMP
WITH RECURSIVE deret AS (
    SELECT DATE '2025-07-07' AS tgl
    UNION ALL
    SELECT tgl + INTERVAL '1 day' FROM deret WHERE tgl < DATE '2025-07-10'
)
SELECT tgl FROM deret;

-- BENAR: kembalikan hasilnya ke DATE
WITH RECURSIVE deret AS (
    SELECT DATE '2025-07-07' AS tgl
    UNION ALL
    SELECT (tgl + INTERVAL '1 day')::date FROM deret WHERE tgl < DATE '2025-07-10'
)
SELECT d.tgl, COUNT(ps.id) AS jumlah_pesanan
FROM   deret d
LEFT   JOIN pesanan ps ON ps.tanggal = d.tgl
GROUP  BY d.tgl
ORDER  BY d.tgl;
