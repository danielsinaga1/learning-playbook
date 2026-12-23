import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidateKeys, fds, losslessChase, minimalCover, tampilFd } from '../src/normalisasi.ts';
import { jejakChase, jejakKunci, jejakMinimalCover } from '../src/jejak-normalisasi.ts';
import { kasusNormalisasi } from '../src/kasus-normalisasi.ts';

const R = (s: string) => s.split(',').map((x) => x.trim());
const kunciDari = (jejak: string[]) => jejak.filter((l) => l.endsWith('KUNCI')).map((l) => R(/^\{(.*?)\}/.exec(l)![1]!)).sort();

test('jejakKunci menemukan kunci yang sama dengan candidateKeys', () => {
  for (const [r, f] of [
    ['A, B, C, D', fds('A, B -> C, D', 'C -> A')],
    ['A, B, C, D, E', fds('A, B -> C', 'C -> D', 'D -> E', 'E -> A')],
    ['A, B, C, D, E', fds('A -> B', 'B, C -> E', 'E, D -> A')],
    ['A, B, C', fds('A -> B', 'B -> C')],
    ['A, B', fds('A -> B', 'B -> A')],
  ] as const) assert.deepEqual(kunciDari(jejakKunci(R(r), f)), candidateKeys(R(r), f).sort());
});

test('jejakMinimalCover berakhir dengan hasil minimalCover', () => {
  for (const f of [fds('A -> B, C', 'B -> C', 'A -> B', 'A, B -> C'), fds('A, B -> C', 'C -> D', 'A -> B'), fds('A -> B', 'B -> A', 'A -> C')]) {
    assert.equal(jejakMinimalCover(f).at(-1), `hasil: ${minimalCover(f).map(tampilFd).join('; ')}`);
  }
});

test('jejakChase sepakat dengan losslessChase', () => {
  const r = R('A, B, C, D');
  const f = fds('A -> B', 'C -> D');
  for (const d of [[R('A, B'), R('A, C, D')], [R('A, B'), R('C, D')], [R('A, B'), R('C, D'), R('A, C')], [R('A, B, C'), R('B, D')]]) {
    assert.equal(jejakChase(r, d, f).lossless, losslessChase(r, d, f), JSON.stringify(d));
  }
});

test('kasus perbankan: kesimpulan yang dikutip di modul teori', () => {
  const k = kasusNormalisasi();
  assert.deepEqual(kunciDari(k['kunci-rekening']), [['no_rek']]);
  assert.deepEqual(kunciDari(k['kunci-kartu']), [['cif', 'jenis'], ['no_kartu']]);
  assert.equal(k['chase-lossless'].lossless, true);
  assert.equal(k['chase-lossy'].lossless, false);
  assert.ok(k['bcnf-pendamping'].some((l) => /FD yang hilang.*cif, layanan -> petugas/.test(l)));
});
