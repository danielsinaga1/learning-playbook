WITH internal(ref, nominal) AS (VALUES ('TRF-01', 500000), ('TRF-02', 250000), ('TRF-03', 100000)),
     bank(ref, nominal)     AS (VALUES ('TRF-01', 500000), ('TRF-02', 275000), ('TRF-04', 90000))
SELECT COALESCE(i.ref, b.ref) AS ref,
       i.nominal AS internal,
       b.nominal AS bank,
       CASE WHEN b.ref IS NULL         THEN 'hanya di internal'
            WHEN i.ref IS NULL         THEN 'hanya di bank'
            WHEN i.nominal <> b.nominal THEN 'nominal berbeda'
            ELSE 'cocok' END AS status
FROM   internal i
FULL   JOIN bank b ON b.ref = i.ref
ORDER  BY 1;
