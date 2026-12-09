-- name ikut di GROUP BY: setiap pegawai menjadi grupnya sendiri
EXPLAIN
SELECT dept_id, name, COUNT(*) FROM employee_besar GROUP BY dept_id, name;

-- Hanya kolom yang dibutuhkan
EXPLAIN
SELECT dept_id, COUNT(*) FROM employee_besar GROUP BY dept_id;
