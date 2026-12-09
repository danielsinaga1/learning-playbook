SELECT emp_id, name, salary
FROM employee
ORDER BY salary DESC, emp_id
LIMIT 5;

-- Bila nilai seri di batas harus ikut (SQL standar, PostgreSQL 13+):
SELECT emp_id, name, salary
FROM employee
ORDER BY salary DESC
FETCH FIRST 2 ROWS WITH TIES;
