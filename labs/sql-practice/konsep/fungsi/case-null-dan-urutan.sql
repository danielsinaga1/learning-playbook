-- CASE email WHEN NULL membandingkan dengan =, jadi cabangnya tidak pernah cocok
SELECT nama,
       CASE email WHEN NULL THEN 'kosong' ELSE 'terisi' END     AS salah,
       CASE WHEN email IS NULL THEN 'kosong' ELSE 'terisi' END  AS benar
FROM   pelanggan WHERE id IN (5, 6) ORDER BY id;

-- Batas terendah di depan menelan cabang di bawahnya
SELECT nama, harga,
       CASE WHEN harga >= 50000 THEN 'Medium' WHEN harga >= 80000 THEN 'High' ELSE 'Low' END AS salah,
       CASE WHEN harga >= 80000 THEN 'High' WHEN harga >= 50000 THEN 'Medium' ELSE 'Low' END AS benar
FROM   produk WHERE id IN (1, 4, 6) ORDER BY harga DESC;
