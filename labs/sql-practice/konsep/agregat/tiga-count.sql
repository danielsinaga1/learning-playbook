SELECT COUNT(*)             AS semua_baris,
       COUNT(email)         AS email_terisi,
       COUNT(DISTINCT kota) AS kota_berbeda
FROM   pelanggan;
