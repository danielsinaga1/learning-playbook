SELECT name
FROM employee
WHERE dept_id IN (SELECT d.dept_id
                  FROM department d
                  JOIN location l ON l.loc_id = d.loc_id
                  WHERE l.city = 'Bandung')
ORDER BY name;
