CREATE TABLE gaji (nama TEXT, salary NUMERIC(12, 2));
INSERT INTO gaji VALUES ('A', 54545.00), ('B', 54545.45), ('C', 54545.46), ('D', 54546.00);

-- Pindahkan aritmetika ke sisi konstanta, tetapi jangan membulatkan konstantanya
SELECT nama, salary,
       salary * 1.1 > 60000 AS asli,
       salary > 54545       AS dibulatkan_54545,
       salary > 60000 / 1.1 AS konstanta_dihitung
FROM gaji
ORDER BY salary;
