-- Pagari dampak transaksi panjang (bisa juga diset per role atau di konfigurasi server)
SET LOCAL statement_timeout = '5s';
SET LOCAL lock_timeout = '2s';
SET LOCAL idle_in_transaction_session_timeout = '30s';
SHOW statement_timeout;
SHOW lock_timeout;

-- Cari transaksi yang terbuka paling lama
SELECT pid, now() - xact_start AS lama, state, LEFT(query, 60) AS query
FROM pg_stat_activity
WHERE xact_start IS NOT NULL
ORDER BY xact_start
LIMIT 5;
