SELECT e.name, e.dept_id
FROM employee e
WHERE e.dept_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM department d WHERE d.dept_id = e.dept_id);
