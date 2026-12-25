import { bacaAlir } from './baca-alir.mjs'

/** Menampilkan jawaban sambil diketik. Panggil `batal.abort()` ketika pengguna menutup percakapan. */
export async function tanya(teks, elemen, batal = new AbortController()) {
  const respons = await fetch('/asisten/alir', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ teks }),
    signal: batal.signal,
  })
  elemen.textContent = ''
  for await (const potongan of bacaAlir(respons)) {
    elemen.textContent += potongan.teks // bukan innerHTML: jawaban model adalah teks, bukan HTML
  }
}
