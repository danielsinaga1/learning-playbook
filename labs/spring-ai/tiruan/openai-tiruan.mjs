// Meniru dua endpoint OpenAI di localhost, supaya aplikasi bisa dicoba tanpa API key dan tanpa biaya.
// Pemakaian: node tiruan/openai-tiruan.mjs [port]
//
// Ini bukan AI. Jawabannya mengulang pesan terakhir, jadi yang terlihat adalah apa yang dikirim aplikasi
// ke model. Dua bentuk kalimat membuatnya meminta tool, kalau aplikasi menawarkan tool itu:
//   saldo 1111000011
//   transfer 50000 dari 1111000011 ke 2222000022
import { createServer } from 'node:http'

const port = Number(process.argv[2] ?? 4010)
const DIMENSI = 256

const PERMINTAAN_TOOL = [
  { nama: 'cek_saldo', pola: /saldo\D*(\d{10})/i, argumen: ([, nomorRekening]) => ({ nomorRekening }) },
  {
    nama: 'transfer',
    pola: /transfer\D*(\d+) dari (\d{10}) ke (\d{10})/i,
    argumen: ([, nominal, dari, ke]) => ({ nominal: Number(nominal), dari, ke }),
  },
]

const isiTeks = (isi) => (Array.isArray(isi) ? isi.map((bagian) => bagian.text ?? '').join('') : (isi ?? ''))

/** Pesan assistant untuk satu request: permintaan tool atau teks. */
function jawab({ messages, tools = [] }) {
  const terakhir = messages.at(-1)
  const teks = isiTeks(terakhir.content)
  if (terakhir.role === 'user') {
    for (const { nama, pola, argumen } of PERMINTAAN_TOOL) {
      const cocok = pola.exec(teks)
      if (cocok && tools.some((t) => t.function.name === nama)) {
        const panggilan = { name: nama, arguments: JSON.stringify(argumen(cocok)) }
        return { role: 'assistant', content: '', tool_calls: [{ id: `call_${Date.now()}`, type: 'function', function: panggilan }] }
      }
    }
  }
  return { role: 'assistant', content: `[tiruan, menerima ${messages.length} pesan] ${teks}` }
}

/** Embedding dari kata yang sama, bukan makna. Hitungannya sama dengan ServerTiruan.java. */
function vektor(teks) {
  const v = new Array(DIMENSI).fill(0)
  v[0] = 0.01
  for (const kata of teks.toLowerCase().split(/[^a-z0-9]+/)) {
    if (kata.length <= 3) continue
    let hash = 0
    for (const huruf of kata) hash = (Math.imul(31, hash) + huruf.charCodeAt(0)) | 0
    v[1 + (((hash % (DIMENSI - 1)) + DIMENSI - 1) % (DIMENSI - 1))] += 1
  }
  return v
}

const PEMAKAIAN = { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30 }
const DASAR = { id: 'chatcmpl-tiruan', created: 1, model: 'model-tiruan' }

async function alirkan(res, pesan, { stream_options: opsi }) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' })
  const kirim = (choices, usage = null) =>
    res.write(`data: ${JSON.stringify({ ...DASAR, object: 'chat.completion.chunk', choices, usage })}\n\n`)
  for (const kata of pesan.content.match(/\s*\S+/g) ?? []) {
    kirim([{ index: 0, delta: { content: kata }, finish_reason: null }])
    await new Promise((lanjut) => setTimeout(lanjut, 50))
  }
  kirim([{ index: 0, delta: {}, finish_reason: 'stop' }])
  if (opsi?.include_usage) kirim([], PEMAKAIAN)
  res.end('data: [DONE]\n\n')
}

const server = createServer(async (req, res) => {
  const json = (status, isi) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(isi))
  let mentah = ''
  for await (const potongan of req.setEncoding('utf8')) mentah += potongan
  console.log(req.method, req.url)
  if (req.method === 'POST' && req.url === '/v1/embeddings') {
    const { input } = JSON.parse(mentah)
    const data = [input].flat().map((teks, index) => ({ object: 'embedding', index, embedding: vektor(teks) }))
    return json(200, { object: 'list', model: 'embedding-tiruan', data, usage: { prompt_tokens: 5, total_tokens: 5 } })
  }
  if (req.method === 'POST' && req.url === '/v1/chat/completions') {
    const permintaan = JSON.parse(mentah)
    const message = jawab(permintaan)
    if (permintaan.stream) return alirkan(res, message, permintaan)
    const alasan = message.tool_calls ? 'tool_calls' : 'stop'
    const choices = [{ index: 0, message, finish_reason: alasan }]
    return json(200, { ...DASAR, object: 'chat.completion', choices, usage: PEMAKAIAN })
  }
  return json(404, { error: { message: `rute tidak ditiru: ${req.method} ${req.url}`, type: 'tiruan' } })
})

server.listen(port, '127.0.0.1', () => console.log(`OpenAI tiruan siap di http://localhost:${port}/v1`))
