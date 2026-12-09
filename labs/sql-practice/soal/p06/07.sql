SELECT year, sales,
       LAG(sales, 1) OVER (ORDER BY year) AS prev_year_sales,
       ROUND((sales - LAG(sales, 1) OVER (ORDER BY year)) * 100.0
             / NULLIF(LAG(sales, 1) OVER (ORDER BY year), 0), 2) AS yoy_growth
FROM yearly_sales
ORDER BY year;
