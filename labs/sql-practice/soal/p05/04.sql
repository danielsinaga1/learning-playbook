SELECT dept_name, name, salary
FROM (
  SELECT d.dept_name, e.name, e.salary,
         ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC, e.emp_id) AS rn
  FROM employee e
  JOIN department d ON d.dept_id = e.dept_id
) t
WHERE rn <= 2
ORDER BY dept_name, salary DESC, name;

-- Bila karyawan bergaji seri harus ikut semua: DENSE_RANK
SELECT dept_name, name, salary
FROM (
  SELECT d.dept_name, e.name, e.salary,
         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM employee e
  JOIN department d ON d.dept_id = e.dept_id
) t
WHERE rnk <= 2
ORDER BY dept_name, salary DESC, name;
