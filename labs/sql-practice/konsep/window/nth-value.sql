SELECT kategori_id, nama, harga,
       FIRST_VALUE(nama)  OVER w AS termahal,
       NTH_VALUE(nama, 2) OVER w AS termahal_kedua,
       LAST_VALUE(nama)   OVER w AS termurah
FROM   produk
WINDOW w AS (PARTITION BY kategori_id ORDER BY harga DESC
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
ORDER  BY kategori_id, harga DESC;
