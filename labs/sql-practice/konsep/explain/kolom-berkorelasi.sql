SET LOCAL default_statistics_target = 1000;       -- statistik dari semua baris, supaya angkanya pasti

-- Planner mengalikan peluang seolah kedua kolom bebas: 100.000 x 0,02 x 0,1 = 200
EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF, SUMMARY OFF)
SELECT emp_id FROM employee_besar WHERE dept_id = 1 AND status = 'INACTIVE';

CREATE STATISTICS st_dept_status (mcv) ON dept_id, status FROM employee_besar;
ANALYZE employee_besar;

-- Dengan statistik gabungan
EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF, SUMMARY OFF)
SELECT emp_id FROM employee_besar WHERE dept_id = 1 AND status = 'INACTIVE';
