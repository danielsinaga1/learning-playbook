SELECT d.dept_name, e.name
FROM department d
LEFT JOIN employee e ON e.dept_id = d.dept_id   -- setara employee RIGHT JOIN department
ORDER BY d.dept_name, e.name;
