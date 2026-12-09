EXPLAIN
SELECT e.emp_id, e.salary
FROM employee_besar e
WHERE e.salary > (SELECT AVG(i.salary) FROM employee_besar i WHERE i.dept_id = e.dept_id);

EXPLAIN
SELECT e.emp_id, e.salary
FROM employee_besar e
JOIN (SELECT dept_id, AVG(salary) AS avg_sal FROM employee_besar GROUP BY dept_id) t
  ON t.dept_id = e.dept_id
WHERE e.salary > t.avg_sal;
