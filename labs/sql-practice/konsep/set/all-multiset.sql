-- a berisi 1, 1, 1, 2 dan b berisi 1, 1, 3
WITH a(v) AS (VALUES (1), (1), (1), (2)), b(v) AS (VALUES (1), (1), (3)),
     hasil(urut, operator, v) AS (
       SELECT 1, 'UNION', v         FROM (SELECT v FROM a UNION SELECT v FROM b) x
       UNION ALL SELECT 2, 'UNION ALL', v     FROM (SELECT v FROM a UNION ALL SELECT v FROM b) x
       UNION ALL SELECT 3, 'INTERSECT', v     FROM (SELECT v FROM a INTERSECT SELECT v FROM b) x
       UNION ALL SELECT 4, 'INTERSECT ALL', v FROM (SELECT v FROM a INTERSECT ALL SELECT v FROM b) x
       UNION ALL SELECT 5, 'EXCEPT', v        FROM (SELECT v FROM a EXCEPT SELECT v FROM b) x
       UNION ALL SELECT 6, 'EXCEPT ALL', v    FROM (SELECT v FROM a EXCEPT ALL SELECT v FROM b) x)
SELECT operator, STRING_AGG(v::text, ', ' ORDER BY v) AS isi, COUNT(*) AS baris
FROM   hasil
GROUP  BY urut, operator
ORDER  BY urut;
