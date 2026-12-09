import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bentukNormal, candidateKeys, closure, dekomposisiBCNF, fd, fds, himpunanBagian, isSuperkey, isTrivial,
  jejakClosure, losslessChase, menjagaDependensi, minimalCover, nonPrimeAttributes, partialDependencies,
  pelanggaran3NF, pelanggaranBCNF, primeAttributes, sintesis3NF, superkeys, tampilFd,
} from '../src/normalisasi.ts';

const R = (s: string) => s.split(',').map((x) => x.trim());
const tampil = (xs: ReturnType<typeof fds>) => xs.map(tampilFd);

// ── Halaman 15 ──
test('p15-04 FD trivial vs non-trivial', () => {
  assert.equal(isTrivial(fd('A, B -> A')), true);
  assert.equal(isTrivial(fd('A -> B')), false);
  assert.equal(isTrivial(fd('A, B -> B, C')), false);      // sebagian trivial (B), sebagian tidak (C)
});

test('p15-05 closure {A}', () => {
  const f = fds('A -> B', 'B -> C', 'A, C -> D', 'D -> E');
  assert.deepEqual(closure(['A'], f), R('A, B, C, D, E'));
  assert.deepEqual(jejakClosure(['A'], f), [
    'awal: {A}', 'A -> B => {A, B}', 'B -> C => {A, B, C}', 'A, C -> D => {A, B, C, D}', 'D -> E => {A, B, C, D, E}',
  ]);
});

test('p15-06 F+ untuk R(A, B, C) dengan A -> B, B -> C', () => {
  const r = R('A, B, C');
  const f = fds('A -> B', 'B -> C');
  const tabel = himpunanBagian(r).map((x) => `${x.join('')}+ = ${closure(x, f).join('')}`);
  assert.deepEqual(tabel, ['A+ = ABC', 'B+ = BC', 'C+ = C', 'AB+ = ABC', 'AC+ = ABC', 'BC+ = BC', 'ABC+ = ABC']);
  const jumlahFd = himpunanBagian(r).reduce((n, x) => n + 2 ** closure(x, f).length - 1, 0);
  assert.equal(jumlahFd, 35);                               // X -> Y untuk setiap Y tak kosong di dalam X+
});

test('p15-07 Armstrong: A -> C dari A -> B dan B -> C', () => {
  assert.ok(closure(['A'], fds('A -> B', 'B -> C')).includes('C'));
});

test('p15-08 kunci kandidat lewat closure', () => {
  const r = R('A, B, C, D, E');
  const f = fds('A, B -> C', 'C -> D', 'D -> A');
  assert.deepEqual(candidateKeys(r, f), [R('A, B, E'), R('B, C, E'), R('B, D, E')]);
  assert.deepEqual(closure(R('B, E'), f), R('B, E'));      // B dan E tidak pernah di kanan: wajib ada di setiap kunci
});

test('p15-09 minimal cover', () => {
  assert.deepEqual(tampil(minimalCover(fds('A -> B, C', 'B -> C', 'A -> B', 'A, B -> C'))), ['A -> B', 'B -> C']);
});

test('p15-10 normalisasi Rekening ke 3NF/BCNF', () => {
  const r = R('NoRek, NIK, Nama, KodeCabang, NamaCabang, Saldo');
  const f = fds('NoRek -> NIK, KodeCabang, Saldo', 'NIK -> Nama', 'KodeCabang -> NamaCabang');
  assert.equal(bentukNormal(r, f), '2NF');
  assert.deepEqual(sintesis3NF(r, f), [R('KodeCabang, NamaCabang'), R('KodeCabang, NIK, NoRek, Saldo'), R('NIK, Nama')]);
  assert.ok(sintesis3NF(r, f).every((ri) => pelanggaranBCNF(ri, f).length === 0));
});

// ── Halaman 16 ──
test('p16-01 semua kunci kandidat', () => {
  assert.deepEqual(candidateKeys(R('A, B, C, D'), fds('A, B -> C, D', 'C -> A')), [R('A, B'), R('B, C')]);
});

test('p16-02 semua superkey bila {A} kunci', () => {
  assert.deepEqual(superkeys(R('A, B, C'), fds('A -> B, C')), [R('A'), R('A, B'), R('A, C'), R('A, B, C')]);
});

test('p16-03 atribut prime dan non-prime', () => {
  const f = fds('A, B -> C, D', 'C -> A');
  assert.deepEqual(primeAttributes(R('A, B, C, D'), f), R('A, B, C'));
  assert.deepEqual(nonPrimeAttributes(R('A, B, C, D'), f), ['D']);
});

test('p16-04 kunci kandidat minimal R(A, B, C, D, E)', () => {
  const f = fds('A, B -> C', 'C -> D', 'D -> E', 'E -> A');
  assert.deepEqual(candidateKeys(R('A, B, C, D, E'), f), [R('A, B'), R('B, C'), R('B, D'), R('B, E')]);
});

test('koreksi contoh sumber: A saja sudah kunci untuk A -> B, B -> C, A, C -> D', () => {
  const r = R('A, B, C, D');
  const f = fds('A -> B', 'B -> C', 'A, C -> D');
  assert.deepEqual(candidateKeys(r, f), [['A']]);
  assert.equal(isSuperkey(R('A, C'), r, f), true);           // superkey, tetapi tidak minimal
});

test('p16-09 kunci kandidat dan klasifikasi atribut', () => {
  const r = R('A, B, C, D, E');
  const f = fds('A -> B', 'B, C -> E', 'E, D -> A');
  assert.deepEqual(candidateKeys(r, f), [R('A, C, D'), R('B, C, D'), R('C, D, E')]);
  assert.deepEqual(nonPrimeAttributes(r, f), []);
  assert.equal(bentukNormal(r, f), '3NF');                   // semua atribut prime, tetapi A -> B melanggar BCNF
});

// ── Halaman 17 ──
test('p17-01 partial dependency', () => {
  const f = fds('CourseID -> CourseName');
  assert.deepEqual(tampil(partialDependencies(R('StudID, CourseID, CourseName'), f)), ['CourseID -> CourseName']);
});

test('p17-02 1NF ke 2NF', () => {
  const r = R('StudID, CourseID, CourseName, Fee');
  assert.deepEqual(sintesis3NF(r, fds('CourseID -> CourseName, Fee')), [R('CourseID, CourseName, Fee'), R('CourseID, StudID')]);
});

test('p17-03 dan p17-04 transitive dependency ke 3NF', () => {
  const r = R('EmpID, DeptID, DeptName');
  const f = fds('EmpID -> DeptID', 'DeptID -> DeptName');
  assert.deepEqual(tampil(pelanggaran3NF(r, f)), ['DeptID -> DeptName']);
  assert.deepEqual(sintesis3NF(r, f), [R('DeptID, DeptName'), R('DeptID, EmpID')]);
});

test('p17-05 cek 2NF', () => {
  assert.equal(bentukNormal(R('OrderID, ProductID, Qty, ProductName'), fds('OrderID, ProductID -> Qty', 'ProductID -> ProductName')), '1NF');
  assert.equal(bentukNormal(R('OrderID, CustID, CustName'), fds('OrderID -> CustID', 'CustID -> CustName')), '2NF');
});

test('p17-06 pelanggaran 3NF', () => {
  assert.deepEqual(tampil(pelanggaran3NF(R('A, B, C, D'), fds('A -> B', 'B -> C', 'C -> D'))), ['B -> C', 'C -> D']);
});

test('p17-07 Employee ke 3NF', () => {
  const r = R('EmpID, EmpName, DeptID, DeptName, DeptLocation');
  const f = fds('EmpID -> EmpName, DeptID', 'DeptID -> DeptName, DeptLocation');
  assert.deepEqual(sintesis3NF(r, f), [R('DeptID, DeptLocation, DeptName'), R('DeptID, EmpID, EmpName')]);
});

test('p17-08 Student-Course ke 3NF', () => {
  const r = R('StudID, StudName, CourseID, CourseName, Credits');
  const f = fds('StudID -> StudName', 'CourseID -> CourseName, Credits');
  assert.deepEqual(candidateKeys(r, f), [R('CourseID, StudID')]);
  assert.deepEqual(sintesis3NF(r, f), [R('CourseID, CourseName, Credits'), R('CourseID, StudID'), R('StudID, StudName')]);
});

test('p17-09 Sales ke 3NF', () => {
  const r = R('SaleID, CustID, CustName, ProductID, ProductName, Price, Qty');
  const f = fds('SaleID -> CustID, ProductID, Qty', 'CustID -> CustName', 'ProductID -> ProductName, Price');
  assert.deepEqual(sintesis3NF(r, f), [R('CustID, CustName'), R('CustID, ProductID, Qty, SaleID'), R('Price, ProductID, ProductName')]);
});

test('p17-10 klasifikasi 1NF, 2NF, 3NF, BCNF', () => {
  assert.equal(bentukNormal(R('A, B, C, D'), fds('A, B -> D', 'B -> C')), '1NF');
  assert.equal(bentukNormal(R('A, B, C'), fds('A -> B', 'B -> C')), '2NF');
  assert.equal(bentukNormal(R('A, B, C'), fds('A -> B, C')), 'BCNF');
});

// ── Halaman 18 ──
test('p18-01 dan p18-04 BCNF dan dekomposisinya', () => {
  const r = R('A, B, C');
  const f = fds('A -> B', 'B -> C');
  assert.deepEqual(tampil(pelanggaranBCNF(r, f)), ['B -> C']);
  assert.deepEqual(dekomposisiBCNF(r, f), [R('A, B'), R('B, C')]);
});

test('p18-02 semua pelanggaran BCNF', () => {
  assert.deepEqual(tampil(pelanggaranBCNF(R('A, B, C, D, E'), fds('A -> B', 'B, C -> E', 'E, D -> A'))),
    ['A -> B', 'B, C -> E', 'D, E -> A']);
});

test('p18-03 determinan', () => {
  assert.deepEqual(fds('A -> B', 'A, B -> C', 'C -> D').map((d) => d.kiri.join('')), ['A', 'AB', 'C']);
});

test('p18-05 3NF tetapi bukan BCNF: Student, Course, Instructor', () => {
  const r = R('Student, Course, Instructor');
  const f = fds('Student, Course -> Instructor', 'Instructor -> Course');
  assert.deepEqual(candidateKeys(r, f), [R('Course, Student'), R('Instructor, Student')]);
  assert.equal(bentukNormal(r, f), '3NF');
  const d = dekomposisiBCNF(r, f);
  assert.deepEqual(d, [R('Course, Instructor'), R('Instructor, Student')]);
  assert.equal(losslessChase(r, d, f), true);
  assert.deepEqual(menjagaDependensi(d, f), { terjaga: false, hilang: ['Course, Student -> Instructor'] });
});

test('p18-06 lossless atau lossy', () => {
  const r = R('A, B, C');
  const f = fds('A -> B');
  assert.equal(losslessChase(r, [R('A, B'), R('A, C')], f), true);
  assert.equal(losslessChase(r, [R('A, B'), R('B, C')], f), false);
});

test('p18-07 uji chase lima sub-relasi', () => {
  const r = R('A, B, C, D, E');
  const f = fds('A -> C', 'B -> C', 'C -> D', 'D, E -> C', 'C, E -> A');
  assert.equal(losslessChase(r, [R('A, D'), R('A, B'), R('B, E'), R('C, D, E'), R('A, E')], f), true);
  assert.equal(losslessChase(r, [R('A, D'), R('A, B'), R('B, E')], f), false);
});

test('p18-08 BCNF dengan beberapa FD', () => {
  const r = R('A, B, C, D, E');
  const f = fds('A -> B', 'B, C -> E', 'E, D -> A');
  const d = dekomposisiBCNF(r, f);
  assert.deepEqual(d, [R('A, B'), R('A, C, D'), R('A, C, E')]);
  assert.equal(losslessChase(r, d, f), true);
  assert.deepEqual(menjagaDependensi(d, f), { terjaga: false, hilang: ['B, C -> E', 'D, E -> A'] });
});

test('p18-09 dan p18-10 Employee dan Sales ke BCNF', () => {
  assert.deepEqual(dekomposisiBCNF(R('EmpID, EmpName, DeptID, DeptName, DeptLocation'),
    fds('EmpID -> EmpName, DeptID', 'DeptID -> DeptName, DeptLocation')),
  [R('DeptID, DeptLocation, DeptName'), R('DeptID, EmpID, EmpName')]);
  assert.deepEqual(dekomposisiBCNF(R('SaleID, CustID, CustName, ProductID, ProductName, Price, Qty'),
    fds('SaleID -> CustID, ProductID, Qty', 'CustID -> CustName', 'ProductID -> ProductName, Price')),
  [R('CustID, CustName'), R('CustID, ProductID, Qty, SaleID'), R('Price, ProductID, ProductName')]);
});
