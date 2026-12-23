-- Halaman 1, berakhir di (Jakarta, 2)
SELECT kota, id, nama FROM pelanggan ORDER BY kota, id LIMIT 2;

-- SALAH: kunci halaman hanya kota, sehingga Fajar (juga Jakarta) terlewat
SELECT kota, id, nama FROM pelanggan
WHERE  kota > 'Jakarta' ORDER BY kota, id LIMIT 2;

-- BENAR: bandingkan pasangan (kota, id) dengan baris terakhir halaman sebelumnya
SELECT kota, id, nama FROM pelanggan
WHERE  (kota, id) > ('Jakarta', 2) ORDER BY kota, id LIMIT 2;
