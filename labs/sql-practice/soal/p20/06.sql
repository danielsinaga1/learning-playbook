SELECT t.id, t.tanggal, t.mata_uang, t.jumlah, k.berlaku_mulai AS kurs_sejak, k.ke_idr,
       ROUND(t.jumlah * k.ke_idr, 0) AS nilai_idr
FROM transaksi_valas t
LEFT JOIN LATERAL (                       -- kurs terakhir yang sudah berlaku pada tanggal transaksi
  SELECT berlaku_mulai, ke_idr
  FROM kurs
  WHERE kurs.mata_uang = t.mata_uang AND kurs.berlaku_mulai <= t.tanggal
  ORDER BY berlaku_mulai DESC
  LIMIT 1
) k ON TRUE
ORDER BY t.id;
