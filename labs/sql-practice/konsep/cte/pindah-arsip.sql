CREATE TABLE pesanan_arsip (LIKE pesanan INCLUDING ALL);

-- Hapus detail, hapus pesanan, dan simpan ke arsip dalam SATU perintah atomik
WITH detail_terhapus AS (
    DELETE FROM detail_pesanan
    WHERE  pesanan_id IN (SELECT id FROM pesanan WHERE status = 'batal')
), dipindah AS (
    DELETE FROM pesanan WHERE status = 'batal' RETURNING *
)
INSERT INTO pesanan_arsip SELECT * FROM dipindah RETURNING id, tanggal, status;

-- Tabel asal tidak lagi memuatnya
SELECT (SELECT COUNT(*) FROM pesanan WHERE status = 'batal') AS sisa_batal,
       (SELECT COUNT(*) FROM pesanan_arsip)                  AS di_arsip;
