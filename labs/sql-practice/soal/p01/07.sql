SELECT emp_id, name
FROM employee
WHERE manager_id IS NULL;     -- "= NULL" tidak pernah bernilai TRUE
