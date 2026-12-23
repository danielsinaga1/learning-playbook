-- PostgreSQL menganggap NULL paling besar, jadi muncul PERTAMA pada DESC
SELECT nama, email FROM pelanggan ORDER BY email DESC LIMIT 2;

-- NULLS LAST memindahkannya ke belakang
SELECT nama, email FROM pelanggan ORDER BY email DESC NULLS LAST LIMIT 2;

-- Versi portabel untuk MySQL dan SQL Server
SELECT nama, email FROM pelanggan
ORDER  BY CASE WHEN email IS NULL THEN 1 ELSE 0 END, email DESC LIMIT 2;
