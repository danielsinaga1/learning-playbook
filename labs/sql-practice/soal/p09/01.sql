-- PostgreSQL tidak punya clustered index permanen. Kedekatan urutan fisik terlihat di kolom correlation.
SELECT attname, ROUND(correlation::numeric, 3) AS correlation
FROM pg_stats
WHERE tablename = 'employee_besar' AND attname IN ('dept_id', 'emp_id')
ORDER BY attname;

-- CLUSTER mengurutkan ulang tabel SEKALI sesuai index (tidak dijaga untuk baris baru)
CREATE INDEX idx_emp_dept ON employee_besar (dept_id);
CLUSTER employee_besar USING idx_emp_dept;
ANALYZE employee_besar;

-- Urutan baris dengan dept_id sama tidak dijamin, jadi correlation emp_id setelah CLUSTER bisa berubah-ubah
SELECT attname, ROUND(correlation::numeric, 3) AS correlation
FROM pg_stats
WHERE tablename = 'employee_besar' AND attname = 'dept_id';
