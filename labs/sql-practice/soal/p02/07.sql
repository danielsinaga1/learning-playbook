SELECT COALESCE(d.dept_name, '(tanpa departemen)') AS dept,
       e.role,
       COUNT(*) AS cnt
FROM employee e
LEFT JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name, e.role
ORDER BY d.dept_name NULLS LAST, e.role;
