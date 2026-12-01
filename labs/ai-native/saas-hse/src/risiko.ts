/** Perhitungan domain HSE. Band dan tenggat adalah contoh kebijakan fiktif; tiap perusahaan punya matriksnya sendiri. */
export type Band = 'rendah' | 'sedang' | 'tinggi' | 'ekstrem';

export function bandRisiko(skor: number): Band {
  if (skor >= 15) return 'ekstrem';
  if (skor >= 10) return 'tinggi';
  if (skor >= 5) return 'sedang';
  return 'rendah';
}

export function skorRisiko(kemungkinan: number, konsekuensi: number): { skor: number; band: Band } {
  for (const [nama, nilai] of [['kemungkinan', kemungkinan], ['konsekuensi', konsekuensi]] as const) {
    if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) throw new RangeError(`${nama} harus bilangan bulat 1..5`);
  }
  const skor = kemungkinan * konsekuensi;
  return { skor, band: bandRisiko(skor) };
}

/** LTIFR/TRIFR gaya Australia: kasus per 1.000.000 jam kerja, dibulatkan 2 desimal. */
export function frekuensiPerJutaJam(jumlahKasus: number, jamKerja: number): number {
  if (jamKerja <= 0) throw new RangeError('jam kerja harus lebih dari 0');
  return Math.round((jumlahKasus * 1_000_000) / jamKerja * 100) / 100;
}

/** TRIR gaya OSHA: kasus per 200.000 jam (100 pekerja x 40 jam x 50 minggu). */
export function trirOsha(jumlahKasus: number, jamKerja: number): number {
  if (jamKerja <= 0) throw new RangeError('jam kerja harus lebih dari 0');
  return Math.round((jumlahKasus * 200_000) / jamKerja * 100) / 100;
}

const HARI_TENGGAT: Record<Band, number> = { ekstrem: 1, tinggi: 7, sedang: 30, rendah: 90 };

/** Tenggat tindakan korektif dari band risiko; tanggal ISO (YYYY-MM-DD), dihitung di UTC. */
export function tenggatCapa(band: Band, dibuka: string): string {
  const tanggal = new Date(`${dibuka}T00:00:00Z`);
  tanggal.setUTCDate(tanggal.getUTCDate() + HARI_TENGGAT[band]);
  return tanggal.toISOString().slice(0, 10);
}

/** Terlambat jika hari ini sudah melewati tenggat; pada hari tenggat belum terlambat. */
export function terlambat(tenggat: string, hariIni: string): boolean {
  return hariIni > tenggat;
}
