SELECT d.dept_name,
       COUNT(*) FILTER (WHERE e.salary >= 70000)          AS high_earners,       -- PostgreSQL
       SUM(CASE WHEN e.salary >= 70000 THEN 1 ELSE 0 END) AS high_earners_case   -- semua dialek
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
ORDER BY d.dept_name;
