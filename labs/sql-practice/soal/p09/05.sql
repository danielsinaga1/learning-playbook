CREATE UNIQUE INDEX idx_emp_email ON employee_besar (email);

-- Abaikan baris yang bentrok
INSERT INTO employee_besar (emp_id, name, email, dept_id, salary, status, joining_date)
VALUES (100001, 'Pegawai Baru', 'pegawai7@bank.test', 7, 50000, 'ACTIVE', DATE '2024-06-01')
ON CONFLICT (email) DO NOTHING
RETURNING emp_id;

-- Atau perbarui baris lama (upsert)
INSERT INTO employee_besar (emp_id, name, email, dept_id, salary, status, joining_date)
VALUES (100001, 'Pegawai Baru', 'pegawai7@bank.test', 7, 50000, 'ACTIVE', DATE '2024-06-01')
ON CONFLICT (email) DO UPDATE SET salary = EXCLUDED.salary
RETURNING emp_id, email, salary;
