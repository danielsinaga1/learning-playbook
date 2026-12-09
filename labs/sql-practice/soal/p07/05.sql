WITH unik AS (
  SELECT DISTINCT user_id, login_date FROM logins
), tanda AS (
  SELECT user_id, login_date,
         CASE WHEN login_date - LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date) = 1
              THEN 0 ELSE 1 END AS mulai_baru
  FROM unik
), pulau AS (
  SELECT user_id, login_date,
         SUM(mulai_baru) OVER (PARTITION BY user_id ORDER BY login_date) AS nomor_pulau
  FROM tanda
)
SELECT user_id, MIN(login_date) AS start_date, MAX(login_date) AS end_date
FROM pulau
GROUP BY user_id, nomor_pulau
ORDER BY user_id, start_date;
