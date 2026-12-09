-- Agregasi atas 90% baris: Seq Scan + HashAggregate memang yang termurah
EXPLAIN (COSTS OFF)
SELECT dept_id, SUM(salary) AS total FROM employee_besar WHERE status = 'ACTIVE' GROUP BY dept_id;

-- Filter selektif (10% baris): index parsial + INCLUDE melayani agregasi tanpa membaca tabel
CREATE INDEX idx_emp_inactive_cover ON employee_besar (dept_id) INCLUDE (salary) WHERE status = 'INACTIVE';
EXPLAIN (COSTS OFF)
SELECT dept_id, SUM(salary) AS total FROM employee_besar WHERE status = 'INACTIVE' GROUP BY dept_id;

-- Laporan atas mayoritas baris yang sering dibuka: simpan hasil agregasinya
CREATE MATERIALIZED VIEW mv_gaji_dept AS
SELECT dept_id, status, SUM(salary) AS total, COUNT(*) AS jumlah
FROM employee_besar
GROUP BY dept_id, status;
EXPLAIN (COSTS OFF)
SELECT dept_id, total FROM mv_gaji_dept WHERE status = 'ACTIVE';
