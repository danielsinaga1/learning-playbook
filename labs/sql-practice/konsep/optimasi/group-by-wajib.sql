-- Contoh "lambat" di buku: tanpa GROUP BY, query ini bukan lambat melainkan salah
SELECT dept_id, SUM(salary) FROM employee;

-- Versi benar; menambah WHERE berarti menjawab pertanyaan lain, bukan mengoptimalkan
SELECT dept_id, SUM(salary) AS total_gaji FROM employee GROUP BY dept_id ORDER BY dept_id;
