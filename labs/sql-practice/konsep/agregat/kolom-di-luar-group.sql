-- nama bukan agregat dan tidak disebut di GROUP BY
SELECT kategori_id, nama, MAX(harga) FROM produk GROUP BY kategori_id;

-- Boleh: k.id adalah primary key, jadi k.nama pasti tunggal per grup
SELECT k.id, k.nama, COUNT(p.id) AS jumlah
FROM   kategori k LEFT JOIN produk p ON p.kategori_id = k.id
GROUP  BY k.id
ORDER  BY k.id;
