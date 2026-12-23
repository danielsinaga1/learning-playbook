SELECT a, b,
       a AND b AS "a AND b",
       a OR b  AS "a OR b",
       NOT a   AS "NOT a"
FROM   (VALUES (TRUE), (FALSE), (NULL)) AS x(a)
CROSS  JOIN (VALUES (TRUE), (FALSE), (NULL)) AS y(b)
ORDER  BY a DESC NULLS LAST, b DESC NULLS LAST;
