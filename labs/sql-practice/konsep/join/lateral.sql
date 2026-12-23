-- Untuk SETIAP kategori, subquery kanan dijalankan dengan k.id milik baris itu
SELECT k.nama AS kategori, t.nama AS produk, t.harga
FROM   kategori k
CROSS  JOIN LATERAL (SELECT p.nama, p.harga
                     FROM   produk p
                     WHERE  p.kategori_id = k.id
                     ORDER  BY p.harga DESC
                     LIMIT  2) t
ORDER  BY k.id, t.harga DESC;
