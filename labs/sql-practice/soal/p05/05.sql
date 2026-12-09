SELECT emp_id, name, email
FROM (
  SELECT e.*, ROW_NUMBER() OVER (PARTITION BY email ORDER BY emp_id) AS rn
  FROM employee e
) t
WHERE rn > 1;
