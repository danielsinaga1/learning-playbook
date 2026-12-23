-- Literal teks tanpa tipe menyesuaikan diri menjadi integer
EXPLAIN (COSTS OFF) SELECT name FROM employee_besar WHERE emp_id = '4242';

-- Nilai numeric (mis. BigDecimal dari Java): KOLOM-nya yang dikonversi, index tidak terpakai
EXPLAIN (COSTS OFF) SELECT name FROM employee_besar WHERE emp_id = 4242.0;

-- Kolom teks dibandingkan dengan angka: PostgreSQL menolak
EXPLAIN (COSTS OFF) SELECT emp_id FROM employee_besar WHERE name = 4242;
