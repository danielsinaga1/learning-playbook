SELECT name, salary,
       NTILE(4) OVER (ORDER BY salary DESC, emp_id) AS quartile
FROM employee
ORDER BY quartile, salary DESC, emp_id;
