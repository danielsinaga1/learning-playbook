-- PostgreSQL: pesanan terbaru setiap pelanggan
SELECT DISTINCT ON (pelanggan_id)
       pelanggan_id, id AS pesanan_id, tanggal, status
FROM   pesanan
ORDER  BY pelanggan_id, tanggal DESC, id DESC;

-- Versi portabel dengan ROW_NUMBER: hasilnya sama
SELECT pelanggan_id, pesanan_id, tanggal, status
FROM  (SELECT pelanggan_id, id AS pesanan_id, tanggal, status,
              ROW_NUMBER() OVER (PARTITION BY pelanggan_id
                                 ORDER BY tanggal DESC, id DESC) AS rn
       FROM   pesanan) t
WHERE  rn = 1
ORDER  BY pelanggan_id;
