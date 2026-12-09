SELECT e.name AS employee, m.name AS manager
FROM employee e
JOIN employee m ON m.emp_id = e.manager_id     -- INNER: Andi tidak punya manajer, jadi tidak ikut
ORDER BY m.name, e.name;
