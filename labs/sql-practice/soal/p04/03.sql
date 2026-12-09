SELECT e.name, e.dept_id, e.salary
FROM employee e
WHERE e.salary > (SELECT AVG(i.salary)
                  FROM employee i
                  WHERE i.dept_id = e.dept_id)
ORDER BY e.dept_id, e.salary DESC, e.name;
