SELECT e.name, e.salary, e.joining_date
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
WHERE d.dept_name = 'IT'
  AND e.salary > 50000
  AND e.joining_date >= DATE '2023-01-01'
  AND e.joining_date <  DATE '2024-01-01'   -- rentang, bukan EXTRACT(YEAR ...) = 2023
ORDER BY e.joining_date;
