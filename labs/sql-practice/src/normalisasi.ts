/**
 * Alat bantu teori normalisasi untuk soal halaman 15-19. Atribut ditulis sebagai nama, dipisah koma:
 * fd('EmpID -> Name, DeptID'). Semua fungsi deterministik (hasil diurutkan) agar mudah diuji.
 */
export type FD = { kiri: string[]; kanan: string[] };

const urut = (xs: Iterable<string>) => [...new Set(xs)].sort();
const daftar = (s: string) => urut(s.split(',').map((x) => x.trim()).filter(Boolean));
export const fd = (s: string): FD => {
  const [kiri, kanan] = s.split('->');
  return { kiri: daftar(kiri!), kanan: daftar(kanan!) };
};
export const fds = (...s: string[]) => s.map(fd);
export const tampilFd = (f: FD) => `${f.kiri.join(', ')} -> ${f.kanan.join(', ')}`;
const subset = (a: string[], b: Set<string>) => a.every((x) => b.has(x));

/** X+ : semua atribut yang ditentukan oleh X. */
export function closure(x: Iterable<string>, f: FD[]): string[] {
  const hasil = new Set(x);
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of f) {
      if (subset(d.kiri, hasil) && d.kanan.some((a) => !hasil.has(a))) {
        d.kanan.forEach((a) => hasil.add(a));
        berubah = true;
      }
    }
  }
  return urut(hasil);
}

/** Langkah demi langkah X+ (untuk penjelasan). */
export function jejakClosure(x: string[], f: FD[]): string[] {
  const hasil = new Set(x);
  const langkah = [`awal: {${urut(hasil).join(', ')}}`];
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of f) {
      const baru = d.kanan.filter((a) => !hasil.has(a));
      if (subset(d.kiri, hasil) && baru.length) {
        baru.forEach((a) => hasil.add(a));
        langkah.push(`${tampilFd(d)} => {${urut(hasil).join(', ')}}`);
        berubah = true;
      }
    }
  }
  return langkah;
}

export const isTrivial = (d: FD) => d.kanan.every((a) => d.kiri.includes(a));
export const isSuperkey = (x: string[], r: string[], f: FD[]) => {
  const c = closure(x, f);
  return r.every((a) => c.includes(a));          // X+ memuat semua atribut r (boleh lebih)
};

/** Semua himpunan bagian tidak kosong, terurut berdasarkan ukuran lalu abjad. */
export function himpunanBagian(r: string[]): string[][] {
  const a = urut(r);
  const out: string[][] = [];
  for (let m = 1; m < 1 << a.length; m++) out.push(a.filter((_, i) => m & (1 << i)));
  return out.sort((p, q) => p.length - q.length || p.join().localeCompare(q.join()));
}

export function superkeys(r: string[], f: FD[]): string[][] {
  return himpunanBagian(r).filter((x) => isSuperkey(x, r, f));
}

/** Kunci kandidat = superkey minimal. */
export function candidateKeys(r: string[], f: FD[]): string[][] {
  const kunci: string[][] = [];
  for (const x of himpunanBagian(r)) {
    if (kunci.some((k) => k.every((a) => x.includes(a)))) continue;   // sudah memuat kunci lain
    if (isSuperkey(x, r, f)) kunci.push(x);
  }
  return kunci;
}

export const primeAttributes = (r: string[], f: FD[]) => urut(candidateKeys(r, f).flat());
export const nonPrimeAttributes = (r: string[], f: FD[]) => {
  const prime = new Set(primeAttributes(r, f));
  return urut(r).filter((a) => !prime.has(a));
};

/** Minimal cover: sisi kanan tunggal, tanpa atribut berlebih di kiri, tanpa FD yang redundan. */
export function minimalCover(f: FD[]): FD[] {
  let g: FD[] = f.flatMap((d) => d.kanan.map((a) => ({ kiri: [...d.kiri], kanan: [a] })));
  g = g.map((d) => {
    let kiri = [...d.kiri];
    for (const a of [...kiri]) {
      const tanpa = kiri.filter((x) => x !== a);
      if (tanpa.length && closure(tanpa, g).includes(d.kanan[0]!)) kiri = tanpa;
    }
    return { kiri, kanan: d.kanan };
  });
  const unik = new Map(g.map((d) => [tampilFd(d), d]));
  g = [...unik.values()];
  for (const d of [...g]) {
    const sisa = g.filter((x) => x !== d);
    if (closure(d.kiri, sisa).includes(d.kanan[0]!)) g = sisa;
  }
  return g.sort((p, q) => tampilFd(p).localeCompare(tampilFd(q)));
}

/** FD yang berlaku pada sub-relasi ri (diturunkan dari f), dalam bentuk minimal cover. */
export function proyeksiFd(ri: string[], f: FD[]): FD[] {
  const hasil: FD[] = [];
  for (const x of himpunanBagian(ri)) {
    const kanan = closure(x, f).filter((a) => ri.includes(a) && !x.includes(a));
    if (kanan.length) hasil.push({ kiri: x, kanan });
  }
  return minimalCover(hasil);
}

/** FD non-trivial X -> A (A tunggal) yang berlaku di r: dasar pemeriksaan bentuk normal. */
function fdTunggal(r: string[], f: FD[]): FD[] {
  return proyeksiFd(r, f).flatMap((d) => d.kanan.map((a) => ({ kiri: d.kiri, kanan: [a] })));
}

/** Pelanggaran 2NF: atribut non-prime bergantung pada sebagian kunci kandidat. */
export function partialDependencies(r: string[], f: FD[]): FD[] {
  const nonPrime = new Set(nonPrimeAttributes(r, f));
  const hasil = new Map<string, FD>();
  for (const k of candidateKeys(r, f)) {
    for (const bagian of himpunanBagian(k).filter((s) => s.length < k.length)) {
      const kanan = closure(bagian, f).filter((a) => nonPrime.has(a) && !bagian.includes(a) && r.includes(a));
      if (kanan.length) hasil.set(bagian.join(), { kiri: bagian, kanan });
    }
  }
  return [...hasil.values()];
}

/** Pelanggaran 3NF: X -> A dengan X bukan superkey dan A non-prime. */
export function pelanggaran3NF(r: string[], f: FD[]): FD[] {
  const prime = new Set(primeAttributes(r, f));
  return fdTunggal(r, f).filter((d) => !isSuperkey(d.kiri, r, f) && !prime.has(d.kanan[0]!));
}

/** Pelanggaran BCNF: X -> A non-trivial dengan X bukan superkey. */
export function pelanggaranBCNF(r: string[], f: FD[]): FD[] {
  return fdTunggal(r, f).filter((d) => !isSuperkey(d.kiri, r, f));
}

export function bentukNormal(r: string[], f: FD[]): '1NF' | '2NF' | '3NF' | 'BCNF' {
  if (pelanggaranBCNF(r, f).length === 0) return 'BCNF';
  if (pelanggaran3NF(r, f).length === 0) return '3NF';
  if (partialDependencies(r, f).length === 0) return '2NF';
  return '1NF';
}

/** Dekomposisi BCNF: pecah dengan FD pelanggar X -> X+ sampai semua sub-relasi BCNF. */
export function dekomposisiBCNF(r: string[], f: FD[]): string[][] {
  const r0 = urut(r);
  const fr = proyeksiFd(r0, f);
  const pelanggar = fr.find((d) => !isSuperkey(d.kiri, r0, fr));
  if (!pelanggar) return [r0];
  const xPlus = closure(pelanggar.kiri, fr).filter((a) => r0.includes(a));
  const sisa = urut([...pelanggar.kiri, ...r0.filter((a) => !xPlus.includes(a))]);
  return [...dekomposisiBCNF(xPlus, fr), ...dekomposisiBCNF(sisa, fr)]
    .sort((p, q) => p.join().localeCompare(q.join()));
}

/** Sintesis 3NF (lossless dan menjaga dependensi). */
export function sintesis3NF(r: string[], f: FD[]): string[][] {
  const g = minimalCover(f);
  const perKiri = new Map<string, Set<string>>();
  for (const d of g) {
    const k = d.kiri.join(',');
    if (!perKiri.has(k)) perKiri.set(k, new Set(d.kiri));
    d.kanan.forEach((a) => perKiri.get(k)!.add(a));
  }
  let rel = [...perKiri.values()].map((s) => urut(s));
  if (!rel.some((ri) => isSuperkey(ri, r, f))) rel.push(candidateKeys(r, f)[0]!);
  rel = rel.filter((ri, i) => !rel.some((rj, j) => j !== i && ri.every((a) => rj.includes(a)) && (rj.length > ri.length || j < i)));
  return rel.sort((p, q) => p.join().localeCompare(q.join()));
}

/** Uji chase: apakah dekomposisi lossless terhadap f. */
export function losslessChase(r: string[], dekomposisi: string[][], f: FD[]): boolean {
  const a = urut(r);
  const baris = dekomposisi.map((ri, i) => a.map((x) => (ri.includes(x) ? `a_${x}` : `b${i}_${x}`)));
  const g = f.flatMap((d) => d.kanan.map((k) => ({ kiri: d.kiri, kanan: [k] })));
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of g) {
      const iKiri = d.kiri.map((x) => a.indexOf(x));
      const iKanan = a.indexOf(d.kanan[0]!);
      for (let p = 0; p < baris.length; p++) {
        for (let q = p + 1; q < baris.length; q++) {
          if (!iKiri.every((i) => baris[p]![i] === baris[q]![i])) continue;
          const [u, v] = [baris[p]![iKanan]!, baris[q]![iKanan]!];
          if (u === v) continue;
          const pakai = u.startsWith('a_') ? u : v.startsWith('a_') ? v : u < v ? u : v;
          const buang = pakai === u ? v : u;
          for (const b of baris) b.forEach((nilai, i) => { if (nilai === buang) b[i] = pakai; });
          berubah = true;
        }
      }
    }
  }
  return baris.some((b) => b.every((nilai) => nilai.startsWith('a_')));
}

/** Apakah setiap FD masih bisa ditegakkan di dalam satu sub-relasi (tanpa join)? */
export function menjagaDependensi(dekomposisi: string[][], f: FD[]): { terjaga: boolean; hilang: string[] } {
  const hilang: string[] = [];
  for (const d of f) {
    const hasil = new Set(d.kiri);
    let berubah = true;
    while (berubah) {
      berubah = false;
      for (const ri of dekomposisi) {
        const t = closure([...hasil].filter((x) => ri.includes(x)), f).filter((x) => ri.includes(x));
        for (const x of t) if (!hasil.has(x)) { hasil.add(x); berubah = true; }
      }
    }
    if (!d.kanan.every((x) => hasil.has(x))) hilang.push(tampilFd(d));
  }
  return { terjaga: hilang.length === 0, hilang };
}
