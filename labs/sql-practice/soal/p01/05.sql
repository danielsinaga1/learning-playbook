SELECT e.name, d.dept_name
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
WHERE d.dept_name IN ('IT', 'HR')
ORDER BY d.dept_name, e.name;
