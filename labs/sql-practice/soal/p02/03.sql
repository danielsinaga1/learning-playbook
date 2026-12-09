SELECT COALESCE(d.dept_name, '(tanpa departemen)') AS dept,
       COUNT(*) AS emp_count
FROM employee e
LEFT JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
ORDER BY emp_count DESC, d.dept_name NULLS LAST;
