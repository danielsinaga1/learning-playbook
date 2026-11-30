CREATE TABLE akun (
    id    VARCHAR(40) PRIMARY KEY,
    saldo BIGINT      NOT NULL
);

CREATE TABLE mutasi (
    id_transaksi VARCHAR(40)  NOT NULL,
    akun         VARCHAR(40)  NOT NULL,
    jumlah       BIGINT       NOT NULL,
    keterangan   VARCHAR(200),
    CONSTRAINT uk_mutasi UNIQUE (id_transaksi, akun)
);

CREATE TABLE idempoten (
    id_transaksi VARCHAR(40) PRIMARY KEY,
    hasil        VARCHAR(30) NOT NULL
);
