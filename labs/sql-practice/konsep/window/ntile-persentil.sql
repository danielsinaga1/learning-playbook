SELECT nama, harga,
       NTILE(3)    OVER w                             AS ntile_3,
       ROUND((PERCENT_RANK() OVER w)::numeric, 2)     AS percent_rank,
       ROUND((CUME_DIST()    OVER w)::numeric, 2)     AS cume_dist
FROM   produk
WINDOW w AS (ORDER BY harga DESC)
ORDER  BY harga DESC;
