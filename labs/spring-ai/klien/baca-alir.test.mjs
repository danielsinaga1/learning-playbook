import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { bacaAlir } from './baca-alir.mjs'

/** Response yang mengirim byte dalam potongan sebesar `ukuran`. */
function respons(teks, ukuran) {
  const byte = new TextEncoder().encode(teks)
  const isi = new ReadableStream({
    start(kendali) {
      for (let i = 0; i < byte.length; i += ukuran) kendali.enqueue(byte.slice(i, i + ukuran))
      kendali.close()
    },
  })
  return new Response(isi, { headers: { 'Content-Type': 'text/event-stream' } })
}

const ALIRAN = [
  'data:{"teks":"Biaya"}\n\n',
  'data: {"teks":" BI-FAST Rp2.500 — murah 👍"}\n\n', // satu spasi setelah titik dua, emoji 4 byte
  ': komentar penjaga koneksi\n\n',
  'event:pesan\r\ndata:{"teks":"\\nSelesai."}\r\n\r\n',
].join('')

test('hasil sama di mana pun jaringan memotong aliran', async () => {
  for (let ukuran = 1; ukuran <= ALIRAN.length; ukuran++) {
    let teks = ''
    for await (const p of bacaAlir(respons(ALIRAN, ukuran))) teks += p.teks
    assert.equal(teks, 'Biaya BI-FAST Rp2.500 — murah 👍\nSelesai.', `ukuran ${ukuran}`)
  }
})

test('status gagal menjadi error', async () => {
  await assert.rejects(async () => {
    for await (const _ of bacaAlir(new Response('', { status: 401 })));
  }, /HTTP 401/)
})

const { chromium } = await import('playwright-core').catch(() => ({}))

/** Server yang menjawab pertanyaan dengan dua peristiwa lalu menutup aliran, seperti jawaban yang selesai. */
async function hitungPermintaan(skrip, tungguMs) {
  const diterima = []
  const server = createServer((req, res) => {
    if (req.url === '/') return res.setHeader('Content-Type', 'text/html').end('<!doctype html><p>uji</p>')
    if (!req.url.startsWith('/alir')) return res.writeHead(404).end()
    diterima.push(`${req.method} ${req.url}`)
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.write('data:{"teks":"Halo"}\n\n')
    res.end('data:{"teks":" Budi"}\n\n')
  }).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome' }) // Chrome yang sudah terpasang
    const halaman = await browser.newPage()
    await halaman.goto(`http://127.0.0.1:${server.address().port}/`)
    await halaman.evaluate(skrip)
    await halaman.waitForTimeout(tungguMs)
    return diterima
  } finally {
    await browser?.close()
    server.closeAllConnections()
    server.close()
  }
}

test('EventSource mengirim ulang pertanyaan setelah jawaban selesai', { skip: !chromium && 'butuh playwright' }, async () => {
  const diterima = await hitungPermintaan(() => {
    new EventSource('/alir?q=transfer+ke+budi')
  }, 8000)
  assert.ok(diterima.length >= 2, `hanya ${diterima.length} permintaan`)
  assert.equal(new Set(diterima).size, 1) // pertanyaan yang sama persis
})

test('fetch hanya mengirim sekali', { skip: !chromium && 'butuh playwright' }, async () => {
  const diterima = await hitungPermintaan(() => {
    fetch('/alir', { method: 'POST', body: '{}' }).then((r) => r.text())
  }, 5000)
  assert.deepEqual(diterima, ['POST /alir'])
})
