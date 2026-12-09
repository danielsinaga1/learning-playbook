SELECT month, sales,
       ROUND(AVG(sales) OVER (ORDER BY month
                              ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3
FROM monthly_sales
ORDER BY month;
