CREATE INDEX idx_nama ON employee_besar (name);

-- Kolasi C (urutan byte): LIKE berawalan memakai index biasa
EXPLAIN (COSTS OFF) SELECT emp_id FROM employee_besar WHERE name LIKE 'Pegawai 4242%';

-- Pola yang diawali % tidak punya titik awal pencarian
EXPLAIN (COSTS OFF) SELECT emp_id FROM employee_besar WHERE name LIKE '%4242';

CREATE TABLE pegawai_icu AS
SELECT emp_id, name COLLATE "und-x-icu" AS name FROM employee_besar WHERE emp_id <= 20000;
CREATE INDEX idx_icu ON pegawai_icu (name);
ANALYZE pegawai_icu;

-- Kolasi bahasa (ICU; sama halnya dengan en_US.UTF-8): index biasa tidak dipakai LIKE
EXPLAIN (COSTS OFF) SELECT emp_id FROM pegawai_icu WHERE name LIKE 'Pegawai 4242%';

CREATE INDEX idx_icu_pola ON pegawai_icu (name text_pattern_ops);

-- Obatnya: index dengan operator class text_pattern_ops
EXPLAIN (COSTS OFF) SELECT emp_id FROM pegawai_icu WHERE name LIKE 'Pegawai 4242%';
