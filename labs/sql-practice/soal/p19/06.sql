CREATE TABLE spj (supplier text, part text, project text, PRIMARY KEY (supplier, part, project));
INSERT INTO spj VALUES ('S1', 'P1', 'J2'), ('S1', 'P2', 'J1'), ('S2', 'P1', 'J1'), ('S1', 'P1', 'J1');

-- Satu-satunya kunci kandidat adalah (supplier, part, project). JD *[(S,P),(P,J),(S,J)] berlaku (soal 19.5)
-- tetapi tidak tersirat dari kunci, jadi relasi ini BCNF dan 4NF namun bukan 5NF.
SELECT COUNT(*) AS baris, COUNT(DISTINCT (supplier, part)) AS pasangan_sp FROM spj;
