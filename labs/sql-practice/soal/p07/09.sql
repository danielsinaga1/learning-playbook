SELECT category, product_name, total_qty
FROM (
  SELECT p.category, p.product_name, SUM(oi.quantity) AS total_qty,
         RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity) DESC) AS rnk
  FROM products p
  JOIN order_items oi ON oi.product_id = p.product_id
  GROUP BY p.category, p.product_name
) t
WHERE rnk <= 2
ORDER BY category, total_qty DESC, product_name;
