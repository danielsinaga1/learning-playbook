SELECT d.dept_name, ROUND(AVG(e.salary), 2) AS avg_sal
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
HAVING AVG(e.salary) > 60000
ORDER BY avg_sal DESC;
