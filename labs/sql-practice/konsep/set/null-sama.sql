-- Set operator menganggap dua NULL sama; operator = di JOIN tidak
SELECT (SELECT COUNT(*) FROM (SELECT NULL::int UNION SELECT NULL::int) u)     AS "baris UNION",
       (SELECT COUNT(*) FROM (SELECT NULL::int INTERSECT SELECT NULL::int) i) AS "baris INTERSECT",
       (SELECT COUNT(*) FROM (SELECT NULL::int AS v) a
                        JOIN (SELECT NULL::int AS v) b ON a.v = b.v)          AS "baris JOIN";
