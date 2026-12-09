SELECT e.name AS employee, m.name AS manager
FROM employee e
LEFT JOIN employee m ON m.emp_id = e.manager_id
ORDER BY e.emp_id;
