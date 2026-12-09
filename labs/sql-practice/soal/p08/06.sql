-- Rasio cache hit: rendah berarti banyak baca disk (bottleneck I/O atau memori kurang)
SELECT datname, blks_hit, blks_read,
       ROUND(blks_hit * 100.0 / NULLIF(blks_hit + blks_read, 0), 2) AS cache_hit_pct
FROM pg_stat_database
WHERE datname = current_database();

-- Sesi yang sedang menunggu (lock, I/O) di server sungguhan
SELECT pid, state, wait_event_type, wait_event, LEFT(query, 60) AS query
FROM pg_stat_activity
WHERE state <> 'idle';
