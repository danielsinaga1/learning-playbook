CREATE TABLE employee_1nf (EmpID int PRIMARY KEY, EmpName text, DeptID text, DeptName text, DeptLocation text);
INSERT INTO employee_1nf VALUES
  (1, 'Andi', 'D1', 'IT', 'Jakarta'), (2, 'Budi', 'D1', 'IT', 'Jakarta'), (3, 'Citra', 'D2', 'Finance', 'Bandung');

-- 3NF: DeptName dan DeptLocation bergantung pada DeptID, bukan langsung pada EmpID
CREATE TABLE department (DeptID text PRIMARY KEY, DeptName text NOT NULL, DeptLocation text NOT NULL);
CREATE TABLE employee (EmpID int PRIMARY KEY, EmpName text NOT NULL, DeptID text NOT NULL REFERENCES department);
INSERT INTO department SELECT DISTINCT DeptID, DeptName, DeptLocation FROM employee_1nf;
INSERT INTO employee SELECT EmpID, EmpName, DeptID FROM employee_1nf;

-- Lossless: join kedua tabel menghasilkan tabel awal persis (selisih kedua arah 0)
SELECT
  (SELECT COUNT(*) FROM (SELECT * FROM employee_1nf
                         EXCEPT SELECT e.EmpID, e.EmpName, d.DeptID, d.DeptName, d.DeptLocation
                                FROM employee e JOIN department d USING (DeptID)) x) AS hilang,
  (SELECT COUNT(*) FROM (SELECT e.EmpID, e.EmpName, d.DeptID, d.DeptName, d.DeptLocation
                         FROM employee e JOIN department d USING (DeptID)
                         EXCEPT SELECT * FROM employee_1nf) y) AS berlebih;
