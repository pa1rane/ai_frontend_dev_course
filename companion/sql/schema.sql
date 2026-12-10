-- Run using a local PostgreSQL database with pgvector installed.
-- Illustrative 3-D vectors, not actual embeddings.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS course_chunks (
  id text PRIMARY KEY, owner_id text NOT NULL, page integer NOT NULL,
  content text NOT NULL, embedding vector(3) NOT NULL,
  embedding_model text NOT NULL
);
INSERT INTO course_chunks VALUES
 ('P1','demo',1,'Annual leave is 18 days','[1,0,0]','toy-v1'),
 ('P2','demo',2,'Refunds take five days','[0,1,0]','toy-v1'),
 ('P3','other',1,'Private example','[0,1,0]','toy-v1')
ON CONFLICT (id) DO NOTHING;
SELECT id, content, embedding <=> '[0,1,0]'::vector AS distance
FROM course_chunks WHERE owner_id='demo' AND embedding_model='toy-v1'
ORDER BY distance LIMIT 2;
-- For real usage, select owner from authenticated server identity, parameterize
-- values, choose your provider's actual dimension and reindex on model changes.
