/**
 * Versi "tunjukkan caranya" dari algoritme di normalisasi.ts: hasil akhirnya sama, tetapi setiap langkah dicatat
 * supaya bisa diikuti dengan tangan. Dipakai modul teori; kesamaannya diperiksa test/jejak-normalisasi.test.ts.
 */
import { closure, himpunanBagian, isSuperkey, tampilFd, type FD } from './normalisasi.ts';

const urut = (xs: Iterable<string>) => [...new Set(xs)].sort();
const kurung = (xs: Iterable<string>) => `{${urut(xs).join(', ')}}`;

/** Pencarian kunci kandidat: bagi atribut menjadi wajib / tidak mungkin / perlu dicoba, lalu coba dari yang terkecil. */
export function jejakKunci(r: string[], f: FD[]): string[] {
  const kiri = new Set(f.flatMap((d) => d.kiri));
  const kanan = new Set(f.flatMap((d) => d.kanan.filter((a) => !d.kiri.includes(a))));
  const wajib = urut(r).filter((a) => !kanan.has(a));                 // tidak pernah ditentukan atribut lain
  const mustahil = urut(r).filter((a) => kanan.has(a) && !kiri.has(a));  // hanya muncul di kanan
  const coba = urut(r).filter((a) => !wajib.includes(a) && !mustahil.includes(a));
  const langkah = [
    `wajib ada di setiap kunci : ${kurung(wajib)}`,
    `tidak mungkin ada di kunci: ${kurung(mustahil)}`,
    `perlu dicoba              : ${kurung(coba)}`,
  ];
  const kunci: string[][] = [];
  for (const tambahan of [[], ...himpunanBagian(coba)]) {
    const x = urut([...wajib, ...tambahan]);
    if (!x.length || kunci.some((k) => k.every((a) => x.includes(a)))) continue;
    const xPlus = closure(x, f);
    const superkey = isSuperkey(x, r, f);
    langkah.push(`${kurung(x)}+ = ${kurung(xPlus)}${superkey ? '  -> KUNCI' : ''}`);
    if (superkey) kunci.push(x);
  }
  return langkah;
}

/** Minimal cover dalam tiga tahap yang sama dengan minimalCover(). */
export function jejakMinimalCover(f: FD[]): string[] {
  const tampil = (g: FD[]) => g.map(tampilFd).join('; ');
  let g: FD[] = f.flatMap((d) => d.kanan.map((a) => ({ kiri: [...d.kiri], kanan: [a] })));
  const langkah = [`awal: ${tampil(f)}`, `1. kanan tunggal: ${tampil(g)}`];
  const buangKiri: string[] = [];
  g = g.map((d) => {
    let kiri = [...d.kiri];
    for (const a of [...kiri]) {
      const tanpa = kiri.filter((x) => x !== a);
      if (tanpa.length && closure(tanpa, g).includes(d.kanan[0]!)) {
        buangKiri.push(`${a} berlebih di "${tampilFd({ kiri, kanan: d.kanan })}" karena ${kurung(tanpa)}+ sudah memuat ${d.kanan[0]}`);
        kiri = tanpa;
      }
    }
    return { kiri, kanan: d.kanan };
  });
  langkah.push(`2. atribut kiri berlebih: ${buangKiri.length ? buangKiri.join('; ') : 'tidak ada'}`);
  g = [...new Map(g.map((d) => [tampilFd(d), d])).values()];
  const buangFd: string[] = [];
  for (const d of [...g]) {
    const sisa = g.filter((x) => x !== d);
    if (closure(d.kiri, sisa).includes(d.kanan[0]!)) {
      buangFd.push(tampilFd(d));
      g = sisa;
    }
  }
  langkah.push(`3. FD yang masih bisa diturunkan dari sisanya: ${buangFd.length ? buangFd.join('; ') : 'tidak ada'}`);
  langkah.push(`hasil: ${tampil(g.sort((p, q) => tampilFd(p).localeCompare(tampilFd(q))))}`);
  return langkah;
}

/** Tableau chase per langkah. "a" = nilai asli kolom itu, "b1" = nilai tak dikenal di baris 1, dan seterusnya. */
export function jejakChase(r: string[], dekomposisi: string[][], f: FD[]): { kolom: string[]; tabel: string[][]; langkah: string[]; lossless: boolean } {
  const kolom = [...r];
  const nama = dekomposisi.map((_, i) => `R${i + 1}`);
  const baris = dekomposisi.map((ri, i) => kolom.map((x) => (ri.includes(x) ? 'a' : `b${i + 1}`)));
  const tabel = [baris.map((b, i) => [`${nama[i]}(${dekomposisi[i]!.join(', ')})`, ...b])].flat();
  const langkah: string[] = [];
  let berubah = true;
  while (berubah) {
    berubah = false;
    for (const d of f) {
      for (let p = 0; p < baris.length; p++) for (let q = p + 1; q < baris.length; q++) {
        if (!d.kiri.every((x) => baris[p]![kolom.indexOf(x)] === baris[q]![kolom.indexOf(x)])) continue;
        for (const y of d.kanan) {
          const k = kolom.indexOf(y);
          const [u, v] = [baris[p]![k]!, baris[q]![k]!];
          if (u === v) continue;
          const pakai = u === 'a' || v === 'a' ? 'a' : u < v ? u : v;
          const buang = pakai === u ? v : u;
          baris.forEach((b) => { if (b[k] === buang) b[k] = pakai; });
          langkah.push(`${tampilFd(d)}: ${nama[p]} dan ${nama[q]} sama di ${d.kiri.join(', ')}, jadi samakan ${y} menjadi ${pakai}`);
          berubah = true;
        }
      }
    }
  }
  const utuh = baris.findIndex((b) => b.every((x) => x === 'a'));
  langkah.push(utuh >= 0 ? `baris ${nama[utuh]} seluruhnya "a": dekomposisi LOSSLESS` : 'tidak ada baris yang seluruhnya "a": dekomposisi LOSSY');
  return { kolom: ['pecahan', ...kolom], tabel, langkah, lossless: utuh >= 0 };
}
