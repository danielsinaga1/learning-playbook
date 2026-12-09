SELECT month, sales,
       SUM(sales) OVER (ORDER BY month ROWS UNBOUNDED PRECEDING) AS running_total
FROM monthly_sales
ORDER BY month;
