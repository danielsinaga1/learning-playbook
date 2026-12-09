-- Pulau
SELECT MIN(id) AS start_id, MAX(id) AS end_id
FROM (SELECT id, id - ROW_NUMBER() OVER (ORDER BY id) AS grp FROM nomor_seri) t
GROUP BY grp
ORDER BY start_id;

-- Celah
SELECT g AS missing_id
FROM generate_series((SELECT MIN(id) FROM nomor_seri), (SELECT MAX(id) FROM nomor_seri)) AS g
WHERE NOT EXISTS (SELECT 1 FROM nomor_seri n WHERE n.id = g)
ORDER BY g;
