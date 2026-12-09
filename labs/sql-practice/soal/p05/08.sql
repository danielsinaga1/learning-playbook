SELECT dept_name, name, salary
FROM (
  SELECT d.dept_name, e.name, e.salary,
         PERCENT_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS pr
  FROM employee e
  JOIN department d ON d.dept_id = e.dept_id
) t
WHERE pr <= 0.10
ORDER BY dept_name;
