-- Garis bawah adalah wildcard satu karakter, jadi DISKONX10 ikut cocok
SELECT kode FROM (VALUES ('DISKON_10'), ('DISKONX10'), ('DISKON10')) AS promo(kode)
WHERE  kode LIKE 'DISKON_10';

-- Dengan ESCAPE, garis bawah dibaca harfiah
SELECT kode FROM (VALUES ('DISKON_10'), ('DISKONX10'), ('DISKON10')) AS promo(kode)
WHERE  kode LIKE 'DISKON!_10' ESCAPE '!';

-- Regex PostgreSQL untuk aturan yang tidak bisa ditulis dengan LIKE
SELECT nomor, nomor ~ '^08[0-9]{8,11}$' AS sah
FROM   (VALUES ('081234567890'), ('0812-3456'), ('628123456789')) AS t(nomor);
