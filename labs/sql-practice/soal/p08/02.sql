CREATE INDEX idx_emp_name ON employee_besar (name);

-- Fungsi pada kolom ber-index: index tidak terpakai
EXPLAIN (COSTS OFF)
SELECT emp_id, name FROM employee_besar WHERE UPPER(name) = 'PEGAWAI 4242';

-- Bandingkan kolom apa adanya
EXPLAIN (COSTS OFF)
SELECT emp_id, name FROM employee_besar WHERE name = 'Pegawai 4242';
