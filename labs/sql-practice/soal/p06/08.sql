WITH unik AS (
  SELECT DISTINCT user_id, login_date FROM logins          -- dua login di hari yang sama dihitung satu
), bertanda AS (
  SELECT user_id, login_date,
         login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp
  FROM unik
)
SELECT user_id, MIN(login_date) AS start_date, MAX(login_date) AS end_date, COUNT(*) AS days
FROM bertanda
GROUP BY user_id, grp
ORDER BY user_id, start_date;
