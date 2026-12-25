-- Tabel bersama: ditulis Python, dibaca Spring AI.
-- Nama tabel dan kolom mengikuti bawaan PgVectorStore milik Spring AI.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS vector_store (
    id        uuid PRIMARY KEY,
    content   text        NOT NULL,
    metadata  json        NOT NULL,
    embedding vector(768) NOT NULL
);

-- HNSW di pgvector hanya menerima vektor sampai 2.000 dimensi.
CREATE INDEX IF NOT EXISTS vector_store_embedding_idx
    ON vector_store USING hnsw (embedding vector_cosine_ops);
