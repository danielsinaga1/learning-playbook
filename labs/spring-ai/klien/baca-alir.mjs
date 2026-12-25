/** Membaca Server-Sent Events dari fetch, satu objek JSON per peristiwa. */
export async function* bacaAlir(respons) {
  if (!respons.ok) throw new Error(`HTTP ${respons.status}`)
  // TextDecoderStream menahan huruf multi-byte yang terbelah di antara dua potongan jaringan.
  const pembaca = respons.body.pipeThrough(new TextDecoderStream()).getReader()
  let sisa = ''
  while (true) {
    const { done, value } = await pembaca.read()
    if (done) return
    sisa += value
    // Peristiwa dipisah baris kosong; bagian terakhir mungkin belum lengkap.
    const peristiwa = sisa.split(/\r?\n\r?\n/)
    sisa = peristiwa.pop()
    for (const satu of peristiwa) {
      const data = satu
        .split(/\r?\n/)
        .filter((baris) => baris.startsWith('data:'))
        .map((baris) => baris.slice(5))
        .join('\n')
      if (data) yield JSON.parse(data)
    }
  }
}
