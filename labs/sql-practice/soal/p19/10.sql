CREATE TABLE supplier_part    (supplier text, part text,    PRIMARY KEY (supplier, part));
CREATE TABLE part_project     (part text, project text,     PRIMARY KEY (part, project));
CREATE TABLE supplier_project (supplier text, project text, PRIMARY KEY (supplier, project));
INSERT INTO supplier_part    VALUES ('S1', 'P1'), ('S1', 'P2'), ('S2', 'P1');
INSERT INTO part_project     VALUES ('P1', 'J2'), ('P2', 'J1'), ('P1', 'J1');
INSERT INTO supplier_project VALUES ('S1', 'J2'), ('S1', 'J1'), ('S2', 'J1');

-- Fakta baru: S2 kini memasok P2. P2 dipakai di J1 dan S2 sudah memasok J1,
-- jadi menurut aturan siklik S2 memasok P2 untuk J1.
INSERT INTO supplier_part VALUES ('S2', 'P2');

-- Join ketiga tabel langsung menurunkan (S2, P2, J1) tanpa perlu menulisnya manual
SELECT sp.supplier, sp.part, pp.project
FROM supplier_part sp
JOIN part_project pp USING (part)
JOIN supplier_project sj ON sj.supplier = sp.supplier AND sj.project = pp.project
ORDER BY 1, 2, 3;
