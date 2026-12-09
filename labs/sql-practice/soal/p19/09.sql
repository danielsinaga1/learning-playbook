CREATE TABLE eps (employee text, project text, skill text);
INSERT INTO eps VALUES
  ('Andi', 'QRIS', 'Java'), ('Andi', 'QRIS', 'SQL'), ('Andi', 'Payout', 'Java'), ('Andi', 'Payout', 'SQL'),
  ('Budi', 'Payout', 'Go');

CREATE TABLE employee_project (employee text, project text, PRIMARY KEY (employee, project));
CREATE TABLE employee_skill   (employee text, skill text,   PRIMARY KEY (employee, skill));
INSERT INTO employee_project SELECT DISTINCT employee, project FROM eps;
INSERT INTO employee_skill   SELECT DISTINCT employee, skill FROM eps;

-- Lossless: join kembali sama persis (selisih 0)
SELECT COUNT(*) AS selisih FROM (
  SELECT employee, project, skill FROM employee_project JOIN employee_skill USING (employee)
  EXCEPT SELECT * FROM eps) x;

-- Andi belajar Kotlin: tabel lama butuh satu baris per proyeknya, tabel 4NF cukup satu baris
SELECT (SELECT COUNT(*) FROM employee_project WHERE employee = 'Andi') AS baris_baru_di_eps,
       1 AS baris_baru_di_employee_skill;
