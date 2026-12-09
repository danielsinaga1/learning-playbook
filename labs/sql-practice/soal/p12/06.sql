CREATE INDEX idx_emp_email ON employee_besar (email);

EXPLAIN (COSTS OFF)
SELECT emp_id FROM employee_besar WHERE LOWER(email) = 'pegawai500@bank.test';

-- Pilihan 1: simpan email dalam huruf kecil, bandingkan langsung
EXPLAIN (COSTS OFF)
SELECT emp_id FROM employee_besar WHERE email = 'pegawai500@bank.test';

-- Pilihan 2: index ekspresi bila pencarian memang harus tidak peka huruf
CREATE INDEX idx_emp_email_lower ON employee_besar (LOWER(email));
EXPLAIN (COSTS OFF)
SELECT emp_id FROM employee_besar WHERE LOWER(email) = 'pegawai500@bank.test';
