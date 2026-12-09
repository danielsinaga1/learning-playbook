SELECT 'status' AS kolom, ROUND(COUNT(DISTINCT status)::numeric / COUNT(*), 5) AS selectivity FROM employee_besar
UNION ALL
SELECT 'dept_id', ROUND(COUNT(DISTINCT dept_id)::numeric / COUNT(*), 5) FROM employee_besar
UNION ALL
SELECT 'email', ROUND(COUNT(DISTINCT email)::numeric / COUNT(*), 5) FROM employee_besar;

-- Yang dipakai planner: frekuensi tiap nilai, bukan rata-rata
SELECT most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = 'employee_besar' AND attname = 'status';
