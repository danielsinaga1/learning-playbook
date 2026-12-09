CREATE TABLE pesanan_mentah (order_id text, customer text, products text);
INSERT INTO pesanan_mentah VALUES ('01', 'Riya', 'P1, P2'), ('02', 'Aryan', 'P3, P4, P5');

SELECT order_id, customer, TRIM(p) AS product
FROM pesanan_mentah, unnest(string_to_array(products, ',')) AS p
ORDER BY order_id, product;
