SELECT month, sales,
       LAG(sales)  OVER (ORDER BY month) AS prev_sales,
       LEAD(sales) OVER (ORDER BY month) AS next_sales
FROM monthly_sales
ORDER BY month;
