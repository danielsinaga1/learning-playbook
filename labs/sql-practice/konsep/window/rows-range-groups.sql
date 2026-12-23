WITH t(hari, nominal) AS (VALUES (1, 10), (2, 20), (2, 30), (4, 40))
SELECT hari, nominal,
       SUM(nominal) OVER (ORDER BY hari, nominal ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS "ROWS 1",
       SUM(nominal) OVER (ORDER BY hari GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW)        AS "GROUPS 1",
       SUM(nominal) OVER (ORDER BY hari RANGE BETWEEN 1 PRECEDING AND CURRENT ROW)         AS "RANGE 1"
FROM   t
ORDER  BY hari, nominal;
