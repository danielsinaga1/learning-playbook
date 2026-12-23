-- LIMIT hanya membayar sebagian dari total anaknya: 5077 x 100 / 200000 = 2,54
EXPLAIN SELECT * FROM orders_besar LIMIT 100;

-- Sort harus membaca SEMUA baris dulu: biaya awalnya sudah besar, LIMIT tidak menolong scan-nya
EXPLAIN SELECT * FROM orders_besar ORDER BY amount LIMIT 100;
