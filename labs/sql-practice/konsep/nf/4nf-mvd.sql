-- Dua daftar yang tidak saling terkait disimpan di satu tabel: kontak dan minat produk
CREATE TABLE nasabah_multi (cif TEXT, kontak TEXT, minat TEXT, PRIMARY KEY (cif, kontak, minat));
INSERT INTO nasabah_multi VALUES
  ('C1', 'WA', 'KPR'), ('C1', 'WA', 'Emas'), ('C1', 'Email', 'KPR'), ('C1', 'Email', 'Emas'),
  ('C2', 'WA', 'Emas');

CREATE TABLE nasabah_kontak AS SELECT DISTINCT cif, kontak FROM nasabah_multi;
CREATE TABLE nasabah_minat  AS SELECT DISTINCT cif, minat  FROM nasabah_multi;

-- Uji cif ->> kontak: tabel harus sama dengan gabungan kedua proyeksinya
SELECT COUNT(*) AS pasangan_yang_kurang
FROM (SELECT cif, kontak, minat FROM nasabah_kontak JOIN nasabah_minat USING (cif)
      EXCEPT TABLE nasabah_multi) x;

-- Satu kontak baru untuk C1: berapa baris yang harus ditambah?
SELECT COUNT(*) AS baris_di_tabel_gabungan, 1 AS baris_di_4nf FROM nasabah_minat WHERE cif = 'C1';

DELETE FROM nasabah_multi WHERE (cif, kontak, minat) = ('C1', 'Email', 'Emas');

-- Bila satu kombinasi memang tidak berlaku, MVD-nya tidak ada: memecah tabel menciptakan data palsu
SELECT cif, kontak, minat FROM nasabah_kontak JOIN nasabah_minat USING (cif)
EXCEPT TABLE nasabah_multi;
