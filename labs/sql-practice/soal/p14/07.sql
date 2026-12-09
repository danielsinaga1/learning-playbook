-- Satu query untuk banyak id, bukan satu query per id
SELECT product_id, product_name, price
FROM products_besar
WHERE product_id = ANY (ARRAY[11, 42, 4242])
ORDER BY product_id;

-- Produk beserta 3 pesanan terakhirnya dalam satu round trip (JSON)
SELECT p.product_id, p.product_name,
       (SELECT json_agg(x ORDER BY x.order_id DESC)
        FROM (SELECT i.order_id, i.quantity
              FROM order_items_besar i
              WHERE i.product_id = p.product_id
              ORDER BY i.order_id DESC
              LIMIT 3) x) AS pesanan_terakhir
FROM products_besar p
WHERE p.product_id IN (11, 42)
ORDER BY p.product_id;
