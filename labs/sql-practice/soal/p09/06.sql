CREATE INDEX idx_emp_active_dept ON employee_besar (dept_id) WHERE status = 'ACTIVE';

-- Kondisi query sama dengan WHERE index: partial index dipakai
EXPLAIN (COSTS OFF)
SELECT emp_id FROM employee_besar WHERE dept_id = 7 AND status = 'ACTIVE';

-- Tanpa kondisi status: partial index tidak bisa dipakai
EXPLAIN (COSTS OFF)
SELECT emp_id FROM employee_besar WHERE dept_id = 7;

-- Ukurannya dibanding index penuh
CREATE INDEX idx_emp_dept_full ON employee_besar (dept_id);
SELECT relname AS index_name, pg_relation_size(oid) / 1024 AS size_kb
FROM pg_class
WHERE relname IN ('idx_emp_active_dept', 'idx_emp_dept_full')
ORDER BY relname;
