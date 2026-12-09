SELECT month, sales,
       LAG(sales) OVER (ORDER BY month) AS prev_sales,
       ROUND((sales - LAG(sales) OVER (ORDER BY month)) * 100.0
             / NULLIF(LAG(sales) OVER (ORDER BY month), 0), 2) AS mom_growth
FROM monthly_sales
ORDER BY month;
