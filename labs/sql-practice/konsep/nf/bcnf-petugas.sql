-- Aturan: petugas -> layanan, dan (cif, layanan) -> petugas. Kunci kandidat: (cif, layanan) dan (cif, petugas).
CREATE TABLE pendamping (cif TEXT, layanan TEXT, petugas TEXT, PRIMARY KEY (cif, layanan));
INSERT INTO pendamping VALUES
  ('C1', 'Kredit', 'Rani'), ('C2', 'Kredit', 'Rani'), ('C3', 'Kredit', 'Tono'), ('C1', 'Investasi', 'Sari');

-- 3NF, tetapi fakta "Rani menangani Kredit" tersimpan berulang
SELECT petugas, layanan, COUNT(*) AS kali_disimpan FROM pendamping GROUP BY petugas, layanan ORDER BY petugas;

-- BCNF: setiap determinan menjadi kunci
CREATE TABLE petugas_layanan (petugas TEXT PRIMARY KEY, layanan TEXT NOT NULL, UNIQUE (petugas, layanan));
CREATE TABLE penugasan (cif TEXT, petugas TEXT REFERENCES petugas_layanan, PRIMARY KEY (cif, petugas));
INSERT INTO petugas_layanan SELECT DISTINCT petugas, layanan FROM pendamping;
INSERT INTO penugasan SELECT cif, petugas FROM pendamping;
INSERT INTO penugasan VALUES ('C1', 'Tono');          -- petugas Kredit KEDUA untuk C1, tidak ada yang menolak

-- Harga BCNF: aturan (cif, layanan) -> petugas tidak lagi dijaga constraint mana pun
SELECT p.cif, l.layanan, STRING_AGG(p.petugas, ', ' ORDER BY p.petugas) AS petugas
FROM penugasan p JOIN petugas_layanan l USING (petugas)
GROUP BY p.cif, l.layanan
HAVING COUNT(*) > 1;

-- Jalan tengah: simpan layanan, jaga dengan foreign key gabungan + kunci (cif, layanan)
CREATE TABLE penugasan_aman (
  cif TEXT, layanan TEXT, petugas TEXT NOT NULL,
  PRIMARY KEY (cif, layanan),
  FOREIGN KEY (petugas, layanan) REFERENCES petugas_layanan (petugas, layanan)
);
INSERT INTO penugasan_aman SELECT cif, layanan, petugas FROM pendamping;

-- Petugas Kredit kedua untuk C1: ditolak
INSERT INTO penugasan_aman VALUES ('C1', 'Kredit', 'Tono');

-- Layanan yang tidak cocok dengan petugasnya: ditolak
INSERT INTO penugasan_aman VALUES ('C2', 'Investasi', 'Tono');
