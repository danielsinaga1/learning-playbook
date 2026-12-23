/** Angka 100 dan 100.00 dianggap sama. */
const rapikan = (sel: string) => (/^-?\d+\.\d+$/.test(sel) ? sel.replace(/\.?0+$/, '') : sel);
const kunci = (baris: string[]) => baris.map(rapikan).join(' | ');

export type Beda = { sama: boolean; urutanBeda: boolean; kurang: string[]; lebih: string[] };

/** Bandingkan jawaban dengan solusi. Nama kolom diabaikan; urutan kolom, nilai, dan jumlah barisnya tidak. */
export function bandingkan(jawaban: string[][], solusi: string[][]): Beda {
  const a = jawaban.map(kunci);
  const s = solusi.map(kunci);
  const kurang = [...s];
  const lebih = a.filter((x) => {
    const i = kurang.indexOf(x);
    if (i >= 0) kurang.splice(i, 1);
    return i < 0;
  });
  return { sama: lebih.length + kurang.length === 0, urutanBeda: a.join('\n') !== s.join('\n'), kurang, lebih };
}
