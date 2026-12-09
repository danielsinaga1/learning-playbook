SELECT name
FROM employee
WHERE name LIKE 'S%'          -- PostgreSQL: LIKE peka huruf besar/kecil, ILIKE tidak
ORDER BY name;
