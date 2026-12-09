CREATE TABLE pegawai_dept (emp_id int PRIMARY KEY, name text, dept_id text, dept_name text);
INSERT INTO pegawai_dept VALUES (101, 'Amit', 'D1', 'IT'), (102, 'Rohit', 'D1', 'IT'), (103, 'Neha', 'D2', 'HR');

-- Fakta "D1 = IT" tersimpan lebih dari sekali
SELECT dept_id, dept_name, COUNT(*) AS disimpan
FROM pegawai_dept
GROUP BY dept_id, dept_name
HAVING COUNT(*) > 1;

-- Rancangan ulang: satu fakta, satu tempat
CREATE TABLE department (dept_id text PRIMARY KEY, dept_name text NOT NULL);
CREATE TABLE employee (emp_id int PRIMARY KEY, name text NOT NULL, dept_id text NOT NULL REFERENCES department);
INSERT INTO department SELECT DISTINCT dept_id, dept_name FROM pegawai_dept;
INSERT INTO employee SELECT emp_id, name, dept_id FROM pegawai_dept;

SELECT d.dept_id, d.dept_name, COUNT(e.emp_id) AS pegawai
FROM department d LEFT JOIN employee e ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY d.dept_id;
