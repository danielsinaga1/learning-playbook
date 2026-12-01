/**
 * Permutasi deterministik dari ID soal (hash FNV-1a sebagai seed, lalu mulberry32), supaya kunci jawaban
 * tersebar merata di A–D dan tetap sama setiap kali halaman dimuat. Jangan pakai bit bawah LCG untuk
 * `% (i + 1)`: polanya berulang, sehingga hanya separuh permutasi muncul dan kunci menumpuk di A.
 */
export function urutanAcak(id: string, n: number): number[] {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const j = Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}
