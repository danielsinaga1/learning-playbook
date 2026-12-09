CREATE TABLE spj (supplier text, part text, project text);
INSERT INTO spj VALUES ('S1', 'P1', 'J2'), ('S1', 'P2', 'J1'), ('S2', 'P1', 'J1'), ('S1', 'P1', 'J1');

CREATE TABLE supplier_part    (supplier text, part text,    PRIMARY KEY (supplier, part));
CREATE TABLE part_project     (part text, project text,     PRIMARY KEY (part, project));
CREATE TABLE supplier_project (supplier text, project text, PRIMARY KEY (supplier, project));
INSERT INTO supplier_part    SELECT DISTINCT supplier, part FROM spj;
INSERT INTO part_project     SELECT DISTINCT part, project FROM spj;
INSERT INTO supplier_project SELECT DISTINCT supplier, project FROM spj;

SELECT sp.supplier, sp.part, pp.project
FROM supplier_part sp
JOIN part_project pp USING (part)
JOIN supplier_project sj ON sj.supplier = sp.supplier AND sj.project = pp.project
ORDER BY 1, 2, 3;
