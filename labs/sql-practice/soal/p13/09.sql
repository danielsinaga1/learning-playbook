CREATE TABLE produk_impor (product_id int, product_name text, category text, price numeric(12, 2));

COPY produk_impor FROM '/dev/blob' WITH (FORMAT csv, HEADER true);

SELECT COUNT(*) AS baris, MIN(product_id) AS id_awal, MAX(product_id) AS id_akhir FROM produk_impor;

INSERT INTO products_besar
SELECT product_id, product_name, category, price FROM produk_impor
ON CONFLICT (product_id) DO NOTHING;

SELECT COUNT(*) AS total_produk FROM products_besar;
