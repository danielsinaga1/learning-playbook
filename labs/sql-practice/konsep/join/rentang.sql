WITH tingkat(nama, dari, sebelum, persen) AS (
       VALUES ('Reguler', 0, 200000, 0), ('Silver', 200000, 350000, 5), ('Gold', 350000, NULL, 10)),
     total AS (SELECT pesanan_id, SUM(qty * harga_satuan) AS nilai FROM detail_pesanan GROUP BY pesanan_id)
SELECT t.pesanan_id, t.nilai, g.nama AS tingkat, ROUND(t.nilai * g.persen / 100, 2) AS potongan
FROM   total t
JOIN   tingkat g ON t.nilai >= g.dari AND (t.nilai < g.sebelum OR g.sebelum IS NULL)
ORDER  BY t.nilai DESC;
