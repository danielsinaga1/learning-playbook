-- WHERE pada kolom tabel kanan membuang baris NULL: LEFT JOIN ini sebenarnya INNER JOIN
EXPLAIN (COSTS OFF)
SELECT e.name, d.dept_name
FROM employee_besar e
LEFT JOIN department_besar d ON d.dept_id = e.dept_id
WHERE d.location = 'Bandung';

-- Bila semua karyawan harus tetap tampil, pindahkan filter ke ON
EXPLAIN (COSTS OFF)
SELECT e.name, d.dept_name
FROM employee_besar e
LEFT JOIN department_besar d ON d.dept_id = e.dept_id AND d.location = 'Bandung';
