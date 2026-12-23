SELECT 10 / 3              AS "10 / 3",
       10 / 3.0            AS "10 / 3.0",
       ROUND(10 / 3.0, 2)  AS dibulatkan,
       10 % 3              AS sisa;

-- Persentase: kalikan 100.0 lebih dulu dan lindungi pembagi dengan NULLIF
SELECT 1 / 7 * 100                 AS salah,
       ROUND(100.0 * 1 / 7, 2)     AS benar,
       100.0 * 1 / NULLIF(0, 0)    AS pembagi_nol;
