// PostgreSQL + pgvector di dalam proses Node, untuk belajar tanpa Docker.
// Data hilang saat proses berhenti. Hanya mendengarkan di komputer ini.
import { PGlite } from '@electric-sql/pglite'
import { vector } from '@electric-sql/pglite-pgvector'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'

const port = Number(process.env.PORT ?? 5433)
const db = await PGlite.create({ extensions: { vector } })
const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 5 })
await server.start()
console.log(`siap: postgresql://postgres@127.0.0.1:${port}/postgres`)
