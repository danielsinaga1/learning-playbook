SELECT d.dept_name, SUM(e.salary) AS total_sal
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
HAVING SUM(e.salary) > 150000
ORDER BY total_sal DESC;
