CREATE INDEX idx_orders_note ON orders_besar (note);   -- contoh index yang tidak pernah dibaca

SELECT s.relname AS table_name, s.indexrelname AS index_name, s.idx_scan,
       pg_size_pretty(pg_relation_size(s.indexrelid)) AS size
FROM pg_stat_user_indexes s
JOIN pg_index i ON i.indexrelid = s.indexrelid
WHERE s.idx_scan = 0
  AND NOT i.indisunique          -- index unik/PK menjaga data; jangan dihapus walau jarang dibaca
ORDER BY pg_relation_size(s.indexrelid) DESC;
