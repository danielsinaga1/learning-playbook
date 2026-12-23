-- 6 pelanggan, satu bernama Andi: harapannya 5, hasilnya 4 karena email Fajar NULL
SELECT COUNT(*) AS jumlah FROM pelanggan WHERE email <> 'andi@mail.com';

-- IS DISTINCT FROM memperlakukan NULL sebagai nilai biasa
SELECT COUNT(*) AS jumlah FROM pelanggan WHERE email IS DISTINCT FROM 'andi@mail.com';

-- NULL di dalam daftar IN dan NOT IN
SELECT 1 IN (1, NULL)     AS "1 IN (1, NULL)",
       5 IN (1, NULL)     AS "5 IN (1, NULL)",
       5 NOT IN (1, NULL) AS "5 NOT IN (1, NULL)";
