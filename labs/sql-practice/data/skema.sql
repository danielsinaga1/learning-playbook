-- Dataset latihan (fiktif). Dipakai soal halaman 1-7 dan sebagian halaman 8-14.
create table location (
  loc_id int primary key,
  city   text not null
);

create table department (
  dept_id   int primary key,
  dept_name text not null unique,
  loc_id    int references location (loc_id)
);

-- Sengaja tanpa foreign key ke department: tabel hasil impor, ada data "yatim" untuk latihan.
create table employee (
  emp_id       int primary key,
  name         text not null,
  email        text not null,
  dept_id      int,
  manager_id   int references employee (emp_id),
  role         text not null,
  salary       numeric(12, 2) not null,
  age          int not null,
  joining_date date not null,
  phone        text,
  active       boolean not null default true
);

create table emp_it (name text not null);
create table emp_hr (name text not null);

create table customers (
  customer_id int primary key,
  name        text not null,
  city        text not null,
  signup_date date not null
);

create table products (
  product_id   int primary key,
  product_name text not null,
  category     text not null,
  price        numeric(12, 2) not null
);

create table orders (
  order_id    int primary key,
  customer_id int not null references customers (customer_id),
  order_date  date not null,
  status      text not null
);

create table order_items (
  order_id   int references orders (order_id),
  product_id int references products (product_id),
  quantity   int not null,
  primary key (order_id, product_id)
);

create table monthly_sales (month date primary key, sales numeric(12, 2) not null);
create table yearly_sales (year int primary key, sales numeric(12, 2) not null);

create table logins (user_id int not null, login_date date not null);

create table nomor_seri (id int primary key);

-- Hasil impor mutasi: belum ada primary key, jadi duplikat bisa masuk.
create table transactions (
  txn_id   text not null,
  account  text not null,
  amount   numeric(14, 2) not null,
  txn_date date not null
);
