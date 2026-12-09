SELECT DISTINCT d.dept_name,
       FIRST_VALUE(e.salary) OVER w AS highest_sal,
       LAST_VALUE(e.salary)  OVER w AS lowest_sal
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
WINDOW w AS (PARTITION BY e.dept_id ORDER BY e.salary DESC
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
ORDER BY d.dept_name;

-- Jebakan: tanpa frame eksplisit, LAST_VALUE hanya melihat sampai baris saat ini (beserta baris seri).
SELECT e.name, e.salary,
       LAST_VALUE(e.salary) OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS bukan_terendah
FROM employee e
WHERE e.dept_id = 10
ORDER BY e.salary DESC, e.emp_id;
