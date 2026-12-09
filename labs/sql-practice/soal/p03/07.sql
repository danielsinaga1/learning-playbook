SELECT e.name, d.dept_name, l.city
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
JOIN location   l ON l.loc_id  = d.loc_id
ORDER BY l.city, d.dept_name, e.name;
