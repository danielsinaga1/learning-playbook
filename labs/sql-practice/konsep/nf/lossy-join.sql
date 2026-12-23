CREATE TABLE rekening (no_rekening TEXT PRIMARY KEY, cif TEXT, kode_cabang TEXT);
INSERT INTO rekening VALUES ('R-01', 'C1', 'JKT'), ('R-02', 'C2', 'JKT'), ('R-03', 'C3', 'BDG');

-- Dipecah lewat kode_cabang, padahal kode_cabang bukan kunci di pecahan mana pun
CREATE TABLE a AS SELECT DISTINCT no_rekening, kode_cabang FROM rekening;
CREATE TABLE b AS SELECT DISTINCT cif, kode_cabang FROM rekening;

-- Hasil gabungnya BERTAMBAH: tidak ada baris yang hilang, tetapi muncul pemilik palsu
SELECT no_rekening, cif, kode_cabang,
       CASE WHEN EXISTS (SELECT 1 FROM rekening r WHERE (r.no_rekening, r.cif) = (a.no_rekening, b.cif))
            THEN 'asli' ELSE 'palsu' END AS status
FROM a JOIN b USING (kode_cabang)
ORDER BY no_rekening, cif;
