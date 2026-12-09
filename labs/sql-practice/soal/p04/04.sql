SELECT name
FROM employee
WHERE dept_id = (SELECT dept_id FROM employee WHERE name = 'Hana')
  AND name <> 'Hana'
ORDER BY name;
