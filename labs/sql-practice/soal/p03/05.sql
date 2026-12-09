SELECT e.name, e.dept_id
FROM employee e
LEFT JOIN department d ON d.dept_id = e.dept_id
WHERE d.dept_id IS NULL          -- dept_id NULL, atau menunjuk departemen yang tidak ada
ORDER BY e.emp_id;
