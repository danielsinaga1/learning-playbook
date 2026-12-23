-- Sendok Kayu tidak pernah terjual: subquery-nya kosong, jadi harganya diisi NULL
UPDATE produk p
SET    harga = (SELECT MAX(d.harga_satuan) FROM detail_pesanan d WHERE d.produk_id = p.id);

-- Batasi ke baris yang memang punya pasangan
UPDATE produk p
SET    harga = (SELECT MAX(d.harga_satuan) FROM detail_pesanan d WHERE d.produk_id = p.id)
WHERE  EXISTS (SELECT 1 FROM detail_pesanan d WHERE d.produk_id = p.id);

-- Harga produk 8 tidak berubah
SELECT id, nama, harga FROM produk WHERE id IN (1, 8) ORDER BY id;
