SELECT txn_id, amount, txn_date, COUNT(*) AS cnt
FROM transactions
GROUP BY txn_id, amount, txn_date
HAVING COUNT(*) > 1;
