SELECT name FROM emp_it
INTERSECT
SELECT name FROM emp_hr;

SELECT name FROM emp_it
EXCEPT
SELECT name FROM emp_hr
ORDER BY name;
