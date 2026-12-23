SELECT CASE WHEN GROUPING(pl.kota) = 1 THEN 'SEMUA KOTA' ELSE pl.kota END        AS kota,
       CASE WHEN GROUPING(ps.status) = 1 THEN 'semua status' ELSE ps.status END  AS status,
       COUNT(*)                                                                  AS jumlah
FROM   pesanan ps
JOIN   pelanggan pl ON pl.id = ps.pelanggan_id
GROUP  BY ROLLUP (pl.kota, ps.status)
ORDER  BY GROUPING(pl.kota), pl.kota, GROUPING(ps.status), ps.status;
