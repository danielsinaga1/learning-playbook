SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employee e
JOIN employee m ON m.emp_id = e.manager_id
WHERE e.salary > m.salary;
