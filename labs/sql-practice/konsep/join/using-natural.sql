-- USING: kolom kunci muncul sekali di SELECT *
SELECT *
FROM   (VALUES (1, 'Andi'), (2, 'Budi')) AS a(id, nama)
JOIN   (VALUES (1, 'Jakarta')) AS b(id, kota) USING (id);

-- NATURAL JOIN mencocokkan SEMUA kolom bernama sama, di sini id dan nama sekaligus
SELECT COUNT(*) AS baris FROM produk NATURAL JOIN kategori;
