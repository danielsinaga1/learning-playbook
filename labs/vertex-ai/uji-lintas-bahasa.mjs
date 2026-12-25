// Menguji seluruh jalur tanpa Docker dan tanpa Google Cloud:
//   Python mengisi indeks -> pgvector -> Spring AI menjawab -> model fraud dilayani container Python.
// Pemakaian: node uji-lintas-bahasa.mjs   (butuh: npm ci di db-lokal, uv sync di python dan fraud, Maven, JDK 21)
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const akar = import.meta.dirname
const windows = process.platform === 'win32'
const python = (proyek) => join(akar, proyek, '.venv', windows ? 'Scripts/python.exe' : 'bin/python')
const sementara = mkdtempSync(join(tmpdir(), 'vertex-lab-'))
const [PORT_DB, PORT_VERTEX, PORT_FRAUD] = [55432, 55499, 55480]
const RUTE_ENDPOINT = '/v1/projects/bank-demo/locations/asia-southeast2/endpoints/123'

const lingkungan = {
  ...process.env,
  GOOGLE_CLOUD_PROJECT: 'bank-demo',
  GOOGLE_VERTEX_BASE_URL: `http://127.0.0.1:${PORT_VERTEX}`,
  GOOGLE_APPLICATION_CREDENTIALS: join(sementara, 'kredensial.json'),
}
delete lingkungan.GOOGLE_API_KEY
delete lingkungan.GEMINI_API_KEY
const anak = []

function nyalakan(nama, perintah, argumen, opsi, tandaSiap) {
  return new Promise((selesai, gagal) => {
    const proses = spawn(perintah, argumen, { stdio: ['ignore', 'pipe', 'pipe'], ...opsi })
    anak.push(proses)
    let keluaran = ''
    const batas = setTimeout(() => gagal(new Error(`${nama} tidak siap:\n${keluaran}`)), 60_000)
    proses.once('error', gagal)
    proses.once('close', () => clearTimeout(batas))
    const baca = (data) => {
      keluaran += data
      if (keluaran.includes(tandaSiap)) {
        clearTimeout(batas)
        selesai()
      }
    }
    proses.stdout.on('data', baca)
    proses.stderr.on('data', baca)
    proses.on('exit', (kode) => gagal(new Error(`${nama} berhenti (${kode}):\n${keluaran}`)))
  })
}

function jalankan(nama, perintah, argumen, opsi) {
  console.log(`\n== ${nama}`)
  const hasil = spawnSync(perintah, argumen, { stdio: 'inherit', ...opsi })
  if (hasil.error) throw hasil.error
  if (hasil.status !== 0) throw new Error(`${nama} gagal`)
}

try {
  if (!existsSync(join(akar, 'fraud/model/model.joblib'))) {
    jalankan('melatih model fraud', python('fraud'), ['-m', 'bank_fraud.latih'], { cwd: join(akar, 'fraud') })
  }
  await Promise.all([
    nyalakan('database', process.execPath, ['server.mjs'], { cwd: join(akar, 'db-lokal'), env: { ...process.env, PORT: PORT_DB } }, 'siap: postgresql://'),
    nyalakan('vertex tiruan', python('python'), ['tests/vertex_tiruan.py', PORT_VERTEX, sementara], { cwd: join(akar, 'python') }, 'siap'),
    // Rute container disamakan dengan rute endpoint, jadi container ini berperan sebagai endpoint-nya.
    nyalakan('model fraud', python('fraud'), ['-m', 'uvicorn', 'bank_fraud.server:app', '--host', '127.0.0.1', '--port', PORT_FRAUD], {
      cwd: join(akar, 'fraud'),
      env: { ...process.env, AIP_HEALTH_ROUTE: '/sehat', AIP_PREDICT_ROUTE: `${RUTE_ENDPOINT}:predict` },
    }, `Uvicorn running on http://127.0.0.1:${PORT_FRAUD}`),
  ])

  const db = `postgresql://postgres@127.0.0.1:${PORT_DB}/postgres`
  const siapkan = `import sys, psycopg; psycopg.connect(sys.argv[1], autocommit=True).execute(open(sys.argv[2], encoding="utf-8").read())`
  jalankan('membuat tabel', python('python'), ['-c', siapkan, db, join(akar, 'skema.sql')], {})
  const opsiPython = {
    cwd: join(akar, 'python'),
    env: { ...lingkungan, DB_URL: db },
  }
  jalankan('Python mengisi indeks', python('python'), ['-m', 'bank_vertex.ingest', join(akar, 'kebijakan')], opsiPython)
  // Test berjalan di tabel sementara. Spring harus tetap menemukan data yang baru diisi.
  jalankan('Python menguji pgvector', python('python'), ['-m', 'pytest', '-q', 'tests/test_ingest.py::TestPostgres'], opsiPython)
  // Di Windows Maven berupa berkas .cmd. Panggil lewat cmd.exe hanya dengan argumen tetap.
  const [maven, ...awalan] = windows ? ['cmd.exe', '/d', '/c', 'mvn.cmd'] : ['mvn']
  jalankan('Spring AI membaca indeks', maven, [...awalan, '-o', '-B', '-q', 'test', '-Dtest=LintasBahasaTest', '-DargLine=-Xmx512m'], {
    cwd: join(akar, 'spring'),
    env: {
      ...lingkungan,
      // Surefire menghapus GOOGLE_APPLICATION_CREDENTIALS, jadi test ini menerimanya lewat nama lain.
      LINTAS_KREDENSIAL: lingkungan.GOOGLE_APPLICATION_CREDENTIALS,
      DB_URL: `jdbc:postgresql://127.0.0.1:${PORT_DB}/postgres?prepareThreshold=0`,
      FRAUD_ENDPOINT: `http://127.0.0.1:${PORT_FRAUD}${RUTE_ENDPOINT}`,
    },
  })
  console.log('\nSemua langkah lulus.')
} finally {
  for (const proses of anak) {
    proses.removeAllListeners('exit')
    proses.kill()
  }
  rmSync(lingkungan.GOOGLE_APPLICATION_CREDENTIALS, { force: true })
  rmdirSync(sementara)
}
