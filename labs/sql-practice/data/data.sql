insert into location values (1, 'Jakarta'), (2, 'Bandung'), (3, 'Surabaya');

insert into department values (10, 'IT', 1), (20, 'HR', 1), (30, 'Finance', 2), (40, 'Legal', 3);

insert into employee values
  (1,  'Andi',     'andi@bank.test',  10,   null, 'Lead',    95000, 41, '2019-03-01', '0811-1001', true),
  (2,  'Budi',     'budi@bank.test',  10,   1,    'Dev',     80000, 33, '2021-06-15', '0811-1002', true),
  (3,  'Citra',    'citra@bank.test', 10,   1,    'Dev',     80000, 29, '2023-02-01', '0811-1003', true),
  (4,  'Dewi',     'dewi@bank.test',  10,   2,    'QA',      60000, 27, '2023-08-20', null,        true),
  (5,  'Eko',      'eko@bank.test',   20,   1,    'Manager', 70000, 45, '2018-01-10', '0811-1005', true),
  (6,  'Fajar',    'fajar@bank.test', 20,   5,    'Exec',    45000, 24, '2024-01-05', null,        true),
  (7,  'Gita',     'gita@bank.test',  20,   5,    'Exec',    35000, 26, '2023-11-11', '0811-1007', false),
  (8,  'Hana',     'hana@bank.test',  30,   1,    'Manager', 65000, 31, '2022-04-04', '0811-1008', true),
  (9,  'Indra',    'indra@bank.test', 30,   8,    'Analyst', 72000, 36, '2020-09-09', '0811-1009', true),
  (10, 'Joko',     'joko@bank.test',  null, 2,    'Intern',  30000, 22, '2023-07-01', null,        true),
  (11, 'Sari',     'sari@bank.test',  99,   8,    'Analyst', 58000, 28, '2022-10-10', '0811-1011', true),
  (12, 'Citra W.', 'citra@bank.test', 30,   8,    'Analyst', 55000, 30, '2024-02-02', '0811-1012', true);

insert into emp_it values ('Andi'), ('Budi'), ('Citra'), ('Dewi');
insert into emp_hr values ('Eko'), ('Fajar'), ('Citra');

insert into customers values
  (1, 'Ani',  'Jakarta',  '2023-11-01'),
  (2, 'Bayu', 'Bandung',  '2023-12-15'),
  (3, 'Cici', 'Surabaya', '2024-01-20'),
  (4, 'Dodi', 'Jakarta',  '2024-02-10'),
  (5, 'Euis', 'Bandung',  '2024-03-05');

insert into products values
  (1, 'Kopi Arabika', 'Minuman',      50),
  (2, 'Teh Hijau',    'Minuman',      20),
  (3, 'Susu Oat',     'Minuman',      30),
  (4, 'Roti Gandum',  'Makanan',      15),
  (5, 'Keju',         'Makanan',      40),
  (6, 'Biskuit',      'Makanan',      10),
  (7, 'Sabun',        'Rumah Tangga', 5);

insert into orders values
  (1, 1, '2024-02-05', 'Shipped'),
  (2, 1, '2024-03-02', 'Delivered'),
  (3, 2, '2024-02-20', 'Delivered'),
  (4, 3, '2024-03-15', 'Shipped'),
  (5, 2, '2024-03-28', 'Pending'),
  (6, 4, '2024-01-12', 'Cancelled');

insert into order_items values
  (1, 1, 3), (1, 4, 1),
  (2, 1, 2), (2, 2, 5),
  (3, 3, 4), (3, 5, 2),
  (4, 2, 1), (4, 6, 6),
  (5, 1, 1), (5, 4, 2),
  (6, 7, 2);

insert into monthly_sales values
  ('2024-01-01', 10000), ('2024-02-01', 12000), ('2024-03-01', 15000), ('2024-04-01', 14000);

insert into yearly_sales values (2021, 100000), (2022, 120000), (2023, 150000), (2024, 135000);

insert into logins values
  (101, '2024-01-01'), (101, '2024-01-02'), (101, '2024-01-03'), (101, '2024-01-05'),
  (102, '2024-01-02'), (102, '2024-01-03'), (102, '2024-01-03'), (102, '2024-01-04');

insert into nomor_seri values (1), (2), (3), (5), (6), (8);

insert into transactions values
  ('T-1001', 'ACC-1', 250000, '2024-03-01'),
  ('T-1001', 'ACC-1', 250000, '2024-03-01'),
  ('T-1002', 'ACC-2', 100000, '2024-03-01'),
  ('T-1003', 'ACC-3', 75000,  '2024-03-02'),
  ('T-1003', 'ACC-3', 80000,  '2024-03-02');
