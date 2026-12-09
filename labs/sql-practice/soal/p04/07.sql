SELECT name FROM emp_it
UNION
SELECT name FROM emp_hr
ORDER BY name;

SELECT name FROM emp_it
UNION ALL
SELECT name FROM emp_hr
ORDER BY name;
