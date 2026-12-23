-- ROWS ONLY memotong di tengah nilai seri: salah satu harga 95000 hilang tanpa peringatan
SELECT harga_satuan FROM detail_pesanan
ORDER  BY harga_satuan DESC FETCH FIRST 3 ROWS ONLY;

-- WITH TIES menyertakan semua baris yang seri dengan baris terakhir
SELECT harga_satuan FROM detail_pesanan
ORDER  BY harga_satuan DESC FETCH FIRST 3 ROWS WITH TIES;
