/** Kasus perbankan untuk modul teori normalisasi; keluarannya diekspor ke playbook dan diuji. */
import {
  bentukNormal, candidateKeys, dekomposisiBCNF, fds, jejakClosure, losslessChase, menjagaDependensi, minimalCover,
  nonPrimeAttributes, partialDependencies, pelanggaran3NF, pelanggaranBCNF, primeAttributes, sintesis3NF, tampilFd,
} from './normalisasi.ts';
import { jejakChase, jejakKunci, jejakMinimalCover } from './jejak-normalisasi.ts';

const R = (s: string) => s.split(',').map((x) => x.trim());

// Rekening digabung dengan nasabah dan cabang. Urutan atribut dipakai saat menampilkan tabel.
const rekening = {
  r: R('no_rek, cif, nama, kode_cabang, kota, saldo'),
  f: fds('no_rek -> cif, kode_cabang, saldo', 'cif -> nama', 'kode_cabang -> kota'),
};
// Limit kartu: dua kunci kandidat yang tumpang tindih.
const kartu = {
  r: R('no_kartu, cif, jenis, limit'),
  f: fds('no_kartu -> cif, jenis, limit', 'cif, jenis -> no_kartu'),
};
// Pendamping nasabah: 3NF tetapi bukan BCNF.
const pendamping = {
  r: R('cif, layanan, petugas'),
  f: fds('cif, layanan -> petugas', 'petugas -> layanan'),
};
// Baris slip pembelian produk investasi.
const slip = {
  r: R('no_slip, kode_produk, tanggal, cif, nama, nama_produk, unit'),
  f: fds('no_slip -> tanggal, cif', 'cif -> nama', 'kode_produk -> nama_produk', 'no_slip, kode_produk -> unit'),
};

const fdList = (xs: ReturnType<typeof fds>) => xs.map(tampilFd);
const himpunan = (xs: string[][]) => xs.map((x) => `{${x.join(', ')}}`);

export const kasusNormalisasi = () => ({
  'closure-rekening': jejakClosure(['no_rek'], rekening.f),
  'closure-cif': jejakClosure(['cif'], rekening.f),
  'kunci-rekening': jejakKunci(rekening.r, rekening.f),
  'kunci-kartu': jejakKunci(kartu.r, kartu.f),
  'prime-kartu': [`kunci kandidat : ${himpunan(candidateKeys(kartu.r, kartu.f)).join(' dan ')}`,
    `atribut prime  : {${primeAttributes(kartu.r, kartu.f).join(', ')}}`,
    `atribut lain   : {${nonPrimeAttributes(kartu.r, kartu.f).join(', ')}}`],
  'minimal-cover': jejakMinimalCover(fds('no_rek -> cif, nama', 'cif -> nama', 'no_rek, cif -> kode_cabang', 'kode_cabang -> kota')),
  'slip-bentuk': [
    `kunci kandidat      : ${himpunan(candidateKeys(slip.r, slip.f)).join(' ')}`,
    `melanggar 2NF       : ${fdList(partialDependencies(slip.r, slip.f)).join('; ')}`,
    `melanggar 3NF       : ${fdList(pelanggaran3NF(slip.r, slip.f)).join('; ')}`,
    `bentuk normal kini  : ${bentukNormal(slip.r, slip.f)}`,
    `sintesis 3NF        : ${himpunan(sintesis3NF(slip.r, slip.f)).join(' ')}`,
  ],
  'chase-lossless': jejakChase(rekening.r, [R('no_rek, cif, kode_cabang, saldo'), R('cif, nama'), R('kode_cabang, kota')], rekening.f),
  'chase-lossy': jejakChase(R('no_rek, cif, kode_cabang'), [R('no_rek, kode_cabang'), R('cif, kode_cabang')], fds('no_rek -> cif, kode_cabang')),
  'bcnf-pendamping': (() => {
    const pecah = dekomposisiBCNF(pendamping.r, pendamping.f);
    const jaga = menjagaDependensi(pecah, pendamping.f);
    return [
      `kunci kandidat   : ${himpunan(candidateKeys(pendamping.r, pendamping.f)).join(' dan ')}`,
      `bentuk normal    : ${bentukNormal(pendamping.r, pendamping.f)}`,
      `melanggar BCNF   : ${fdList(pelanggaranBCNF(pendamping.r, pendamping.f)).join('; ')}`,
      `dekomposisi BCNF : ${himpunan(pecah).join(' ')}`,
      `lossless         : ${losslessChase(pendamping.r, pecah, pendamping.f) ? 'ya' : 'tidak'}`,
      `FD yang hilang   : ${jaga.hilang.join('; ') || 'tidak ada'}`,
    ];
  })(),
  'minimal-cover-hasil': fdList(minimalCover(fds('no_rek -> cif, nama', 'cif -> nama', 'no_rek, cif -> kode_cabang', 'kode_cabang -> kota'))),
});
