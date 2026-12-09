CREATE TABLE spj (supplier text, part text, project text);
INSERT INTO spj VALUES ('S1', 'P1', 'J2'), ('S1', 'P2', 'J1'), ('S2', 'P1', 'J1'), ('S1', 'P1', 'J1');

-- Join dua proyeksi menghasilkan baris palsu
SELECT sp.supplier, sp.part, pj.project
FROM (SELECT DISTINCT supplier, part FROM spj) sp
JOIN (SELECT DISTINCT part, project FROM spj) pj USING (part)
EXCEPT SELECT * FROM spj;

-- Join tiga proyeksi kembali persis: JD *[(S,P), (P,J), (S,J)] berlaku
SELECT COUNT(*) AS selisih FROM (
  SELECT sp.supplier, sp.part, pj.project
  FROM (SELECT DISTINCT supplier, part FROM spj) sp
  JOIN (SELECT DISTINCT part, project FROM spj) pj USING (part)
  JOIN (SELECT DISTINCT supplier, project FROM spj) sj
    ON sj.supplier = sp.supplier AND sj.project = pj.project
  EXCEPT SELECT * FROM spj
) x;
