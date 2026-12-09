SELECT d.dept_name
FROM department d
WHERE EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id)
ORDER BY d.dept_name;
