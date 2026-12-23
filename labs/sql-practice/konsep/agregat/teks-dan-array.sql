SELECT kota,
       COUNT(*)                            AS jumlah,
       STRING_AGG(nama, ', ' ORDER BY nama) AS daftar_nama,
       ARRAY_AGG(id ORDER BY id)            AS daftar_id
FROM   pelanggan
GROUP  BY kota
ORDER  BY kota;
