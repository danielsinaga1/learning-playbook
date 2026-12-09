CREATE TABLE pegawai_dept (emp_id int PRIMARY KEY, name text, dept_id text, dept_name text);
INSERT INTO pegawai_dept VALUES (101, 'Amit', 'D1', 'IT'), (102, 'Rohit', 'D1', 'IT'), (103, 'Neha', 'D2', 'HR');

-- Update anomaly: nama departemen diubah di satu baris saja
UPDATE pegawai_dept SET dept_name = 'Tech' WHERE emp_id = 101;
SELECT dept_id, ARRAY_AGG(DISTINCT dept_name) AS nama_berbeda
FROM pegawai_dept GROUP BY dept_id HAVING COUNT(DISTINCT dept_name) > 1;

-- Delete anomaly: menghapus satu-satunya pegawai D2 ikut menghapus fakta "D2 = HR"
DELETE FROM pegawai_dept WHERE emp_id = 103;
SELECT COUNT(*) AS info_d2_tersisa FROM pegawai_dept WHERE dept_id = 'D2';

-- Insert anomaly: departemen baru D3 (Sales) tidak bisa disimpan tanpa pegawai,
-- karena emp_id adalah primary key yang wajib diisi.
