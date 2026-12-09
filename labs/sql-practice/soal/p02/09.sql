SELECT d.dept_name,
       COUNT(*)             AS emp_count,
       SUM(e.salary)        AS total_sal,
       ROUND(AVG(e.salary)) AS avg_sal,
       MIN(e.salary)        AS min_sal,
       MAX(e.salary)        AS max_sal
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
ORDER BY avg_sal DESC;
